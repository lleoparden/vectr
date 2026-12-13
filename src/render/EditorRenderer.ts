/**
 * Editor renderer for the canvas (issue #18).
 *
 * Uses the accepted renderer path from Phase 1 slice 1b: the scene is recorded into
 * a bounded number of Skia pictures (buckets of consecutive top-level roots) and
 * replayed with one `drawPicture` call per bucket. Pan and zoom therefore cost one
 * call per bucket, not per shape, and an edit re-records only the buckets whose
 * roots actually changed.
 *
 * Memory rules: one Path per shape, one Paint per style variant in a bounded cache,
 * pictures disposed on rebuild and on close, and no per-frame allocation beyond the
 * replay loop.
 *
 * Recorded limitations for later slices:
 * - `cornerRadius` is in the model but drawn as a square corner until slice #20 or
 *   later adds rounded-rect rendering.
 * - Text and image nodes do not exist yet (#16, #17); unsupported node kinds are
 *   skipped rather than drawn wrongly.
 */

import type { BlendMode as CanvasBlendMode, ImageFilter, Shader } from 'canvaskit-wasm'
import type { BlendMode, DropShadow, FillGradient, Glow, StrokeCap, StrokeJoin } from '../doc/types.ts'
import type { ArtboardRect } from '../doc/artboards.ts'
import { contentSignature } from './signature.ts'
import { shaderColor, shaderColors } from './shaders.ts'
import { booleanPaths, booleanPolygons, dividePolygons, type BooleanMode, type Polygon } from './boolean.ts'
import { polygonContains } from '../doc/hitTest.ts'
import { flattenedWithWidths, offsetRing, offsetSide, strokeOutline, strokeRing, variableOutline, variableRing } from '../geom/offset.ts'
import { wrapText } from '../doc/textWrap.ts'
import { layoutTextOnPath } from '../doc/textOnPath.ts'
import { rotatePoint } from '../geom/transform.ts'
import { flattenPath } from '../geom/path.ts'
import CanvasKitInit, {
  type Canvas,
  type CanvasKit,
  type Color,
  type Font,
  type GrDirectContext,
  type Image,
  type Paint,
  type Path,
  type SkPicture,
  type Surface,
  type Typeface,
} from 'canvaskit-wasm'
import wasmUrl from 'canvaskit-wasm/bin/canvaskit.wasm?url'
import fontUrl from '../assets/fonts/Inter-Variable.ttf?url'
import type { NodeId } from '../doc/types.ts'
import type { Pattern } from '../doc/types.ts'
import type { MeshGradient } from '../doc/types.ts'
import { meshColorAt } from '../doc/mesh.ts'
import { toRgb } from '../geom/color.ts'
import { DEFAULT_FONT_FAMILY } from '../doc/document.ts'
import { clampCornerRadius, outlinePoints } from '../geom/shapeGeometry.ts'
import type { Scene, SceneLayer, SceneShape } from './scene.ts'

export type EditorRendererInfo = {
  backend: 'webgl' | 'cpu-fallback'
  webglAvailable: boolean
  wasmBytes: number | null
}

export type RenderStats = {
  buckets: number
  shapes: number
  lastRenderMs: number
  p95RenderMs: number
  lastBuildMs: number
  /**
   * Font families a text node asked for that Vectr does not have, which were drawn with the
   * bundled face instead (issue #16's "report the substitution" rule).
   */
  substitutedFonts: string[]
  /** Asset ids a scene asked for that the renderer never received (issue #17). */
  missingAssets: string[]
  /** Decoded images currently held, so the bound on the asset cache is observable. */
  decodedAssets: number
}

type Bucket = {
  key: string
  roots: NodeId[]
  shapes: SceneShape[]
  paths: Path[]
  picture: SkPicture | null
  signature: string
}

/** Upper bound on recorded pictures per scene, matching the measured slice 1b design. */
const MAX_BUCKETS = 16
/** Upper bound on cached paints; a larger palette evicts the batch rather than failing. */
const MAX_PAINTS = 512
const FRAME_SAMPLES = 240

export class EditorRenderer {
  private readonly paintCache = new Map<string, Paint>()
  private readonly colorCache = new Map<string, Color>()
  private readonly ownedPaths: Path[] = []
  /** One Skia font per family/size pair, bounded by the distinct sizes in the document. */
  private readonly fonts = new Map<string, Font>()
  private fontBytes: Uint8Array | null = null
  /** Shadow paints are kept alive by parameter key: a filter deleted after recording can render empty. */
  private readonly shadowPaints = new Map<string, { paint: Paint; filter: ImageFilter }>()
  /** Blur layer paints, kept alive for the same reason as the shadow paints. */
  private readonly blurPaints = new Map<number, { paint: Paint; filter: ImageFilter }>()
  /** Pattern tile shaders by definition; bounded because pattern edits create new keys. */
  private readonly patternShaders = new Map<string, Shader>()
  /** Freeform gradient fields by point set; bounded because edits create new keys. */
  private readonly freeformImages = new Map<string, Image>()
  /** Mesh gradient fields by mesh definition; bounded like the freeform cache. */
  private readonly meshImages = new Map<string, Image>()
  /** Glow paints (colour + opacity + radius), kept alive for the recording. */
  private readonly glowPaints = new Map<string, { paint: Paint; filter: ImageFilter }>()
  private readonly substituted = new Set<string>()
  private typeface: Typeface | null = null
  /** Decoded images, one per asset id, disposed with the renderer. */
  /** Grid chrome: drawn on the page, under the artwork, and never recorded. */
  private grid: { visible: boolean; spacing: number } = { visible: false, spacing: 10 }

  /** Artboard pages from the last scene, drawn under the artwork. */
  private artboards: ArtboardRect[] = []

  private readonly images = new Map<string, Image>()
  private readonly missingAssets = new Set<string>()
  private buckets: Bucket[] = []
  private shapes = 0
  private viewport = { zoom: 1, panX: 0, panY: 0 }
  private surface: Surface
  private context: GrDirectContext | null
  private frameTimes: number[] = []
  private lastRenderMs = 0
  private lastBuildMs = 0

  private constructor(
    private readonly kit: CanvasKit,
    surface: Surface,
    context: GrDirectContext | null,
    private readonly webglHandle: number | null,
    readonly info: EditorRendererInfo,
  ) {
    this.surface = surface
    this.context = context
  }

  static async create(canvas: HTMLCanvasElement): Promise<EditorRenderer> {
    const kit = await CanvasKitInit({ locateFile: () => new URL(wasmUrl, document.baseURI).href })
    const wasmBytes = await readAssetBytes(wasmUrl)
    let webglHandle: number | null = null
    let context: GrDirectContext | null = null
    let surface: Surface | null = null
    try {
      const handle = kit.GetWebGLContext(canvas)
      webglHandle = handle !== null && handle >= 0 ? handle : null
      if (webglHandle !== null) {
        context = kit.MakeWebGLContext(webglHandle)
        surface =
          context === null
            ? null
            : kit.MakeOnScreenGLSurface(context, canvas.width, canvas.height, kit.ColorSpace.SRGB)
      }
    } catch {
      surface = null
    }
    if (surface === null || context === null) {
      context?.releaseResourcesAndAbandonContext()
      if (webglHandle !== null) kit.deleteContext(webglHandle)
      webglHandle = null
      context = null
      surface = kit.MakeSurface(canvas.width, canvas.height)
      if (surface === null) throw new Error('CanvasKit could not create a WebGL or CPU surface.')
    }
    const renderer = new EditorRenderer(kit, surface, context, webglHandle, {
      backend: context === null ? 'cpu-fallback' : 'webgl',
      webglAvailable: context !== null,
      wasmBytes,
    })
    await renderer.loadFont()
    return renderer
  }

  /**
   * Loads the bundled face (issue #16). CanvasKit exposes no system font manager, so text is
   * drawn with Inter — the face slice 1 chose and licensed — and any other requested family is
   * reported as a substitution rather than failing.
   */
  private async loadFont(): Promise<void> {
    try {
      const response = await fetch(new URL(fontUrl, document.baseURI).href)
      if (!response.ok) {
        console.warn(`[vectr-font] Inter could not be read (${response.status}); text will not be drawn.`)
        return
      }
      const buffer = await response.arrayBuffer()
      this.fontBytes = new Uint8Array(buffer.slice(0))
      this.typeface = this.kit.Typeface.MakeTypefaceFromData(buffer)
      if (this.typeface === null) console.warn('[vectr-font] Inter could not be parsed; text will not be drawn.')
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause)
      console.warn(`[vectr-font] Inter could not be loaded: ${message}`)
    }
  }

  private glowPaintFor(effect: Glow): Paint {
    const key = `${effect.radius}|${effect.color}|${effect.opacity}`
    const cached = this.glowPaints.get(key)
    if (cached !== undefined) return cached.paint
    const rgba = shaderColor(effect.color)
    const filter = this.kit.ImageFilter.MakeBlur(effect.radius, effect.radius, this.kit.TileMode.Decal, null)
    const paint = new this.kit.Paint()
    paint.setColor(new Float32Array([rgba[0], rgba[1], rgba[2], Math.min(1, Math.max(0, effect.opacity))]))
    paint.setImageFilter(filter)
    this.glowPaints.set(key, { paint, filter })
    return paint
  }

  private blurPaintFor(radius: number): Paint {
    const cached = this.blurPaints.get(radius)
    if (cached !== undefined) return cached.paint
    const filter = this.kit.ImageFilter.MakeBlur(radius, radius, this.kit.TileMode.Decal, null)
    const paint = new this.kit.Paint()
    paint.setImageFilter(filter)
    this.blurPaints.set(radius, { paint, filter })
    return paint
  }

  private shadowPaintFor(effect: DropShadow): Paint {
    const key = `${effect.x}|${effect.y}|${effect.blur}|${effect.color}|${effect.opacity}`
    const cached = this.shadowPaints.get(key)
    if (cached !== undefined) return cached.paint
    const rgba = shaderColor(effect.color)
    const color = new Float32Array([rgba[0], rgba[1], rgba[2], Math.min(1, Math.max(0, rgba[3] * effect.opacity))])
    const filter = this.kit.ImageFilter.MakeDropShadow(effect.x, effect.y, effect.blur, effect.blur, color, null)
    const paint = new this.kit.Paint()
    paint.setColor(new Float32Array([1, 1, 1, 1]))
    paint.setImageFilter(filter)
    this.shadowPaints.set(key, { paint, filter })
    return paint
  }

  /** The raw bundled face, for Create Outlines; null until the font has loaded. */
  readOutlineFont(): Uint8Array | null {
    return this.fontBytes
  }

  /** The font for a family/size pair, substituting the bundled face and recording it. */
  private fontFor(family: string, size: number): Font | null {
    if (this.typeface === null) return null
    const requested = family.trim() === '' ? DEFAULT_FONT_FAMILY : family
    if (requested.toLowerCase() !== DEFAULT_FONT_FAMILY.toLowerCase() && !this.substituted.has(requested)) {
      this.substituted.add(requested)
      console.warn(`[vectr-font] "${requested}" is not available; drawing with ${DEFAULT_FONT_FAMILY}.`)
    }
    const key = `${requested.toLowerCase()}|${size}`
    const cached = this.fonts.get(key)
    if (cached !== undefined) return cached
    const font = new this.kit.Font(this.typeface, size)
    this.fonts.set(key, font)
    return font
  }

  /**
   * Applies a new scene, re-recording only the buckets whose roots changed. The
   * signature covers everything that affects pixels, so an unchanged bucket keeps
   * its picture and its paths.
   */
  /** Shows or hides the page grid; spacing is in scene units. */
  setGrid(grid: { visible: boolean; spacing: number }): void {
    this.grid = grid
  }

  setScene(scene: Scene): number {
    this.artboards = scene.artboards
    const started = performance.now()
    const previous = this.buckets
    const bucketCount = Math.max(1, Math.min(MAX_BUCKETS, scene.byRoot.length))
    const chunkSize = Math.max(1, Math.ceil(scene.byRoot.length / bucketCount))
    const next: Bucket[] = []

    for (let start = 0; start < scene.byRoot.length; start += chunkSize) {
      const slice = scene.byRoot.slice(start, start + chunkSize)
      const roots = slice.map((entry) => entry.root)
      const shapes = slice.flatMap((entry) => entry.shapes)
      const signature = contentSignature(shapes)
      const key = roots.join('|')
      const reusable = previous.find((bucket) => bucket.key === key && bucket.signature === signature)
      if (reusable !== undefined && reusable.picture !== null) {
        next.push(reusable)
        continue
      }
      const stale = previous.find((bucket) => bucket.key === key)
      stale?.picture?.delete()
      for (const path of stale?.paths ?? []) path.delete()
      next.push({
        key,
        roots,
        shapes,
        paths: shapes.map((shape) => this.makePath(shape)),
        picture: null,
        signature,
      })
    }

    // Buckets that no longer exist must not leak their pictures or paths.
    for (const bucket of previous) {
      if (next.some((entry) => entry.key === bucket.key)) continue
      bucket.picture?.delete()
      for (const path of bucket.paths) path.delete()
    }

    this.buckets = next
    this.shapes = scene.shapes.length
    this.lastBuildMs = performance.now() - started
    return this.lastBuildMs
  }

  /** Re-records the buckets containing the given roots (used by drags). */
  invalidateRoots(roots: NodeId[]): number {
    const started = performance.now()
    const wanted = new Set(roots)
    for (const bucket of this.buckets) {
      if (!bucket.roots.some((root) => wanted.has(root))) continue
      this.recordBucket(bucket)
    }
    return performance.now() - started
  }

  /**
   * Accepts an asset's bytes and decodes them once (issue #17). A file that cannot be decoded
   * is ignored rather than throwing, so a corrupt asset leaves an empty frame instead of
   * taking the editor down; the scene reports it through `missingAssets`.
   */
  putAsset(assetId: string, bytes: Uint8Array): boolean {
    if (this.images.has(assetId)) return true
    try {
      const image = this.kit.MakeImageFromEncoded(bytes)
      if (image === null) return false
      this.images.set(assetId, image)
      this.missingAssets.delete(assetId)
      return true
    } catch {
      return false
    }
  }

  /**
   * Keeps only the decoded images the given asset ids need, releasing the rest (issue #19's
   * "caches are derived, bounded, and explicitly disposed" constraint). A session that opens
   * several documents must not accumulate their pixels, so the canvas calls this whenever the
   * asset set changes, and `dispose` releases whatever is left.
   *
   * Returns how many decoded images were released.
   */
  retainAssets(assetIds: Set<string>): number {
    let released = 0
    for (const [assetId, image] of [...this.images]) {
      if (assetIds.has(assetId)) continue
      image.delete()
      this.images.delete(assetId)
      released += 1
    }
    return released
  }

  /**
   * Renders a top-level layer into a small PNG data URL for the Layers panel (UI enhancement).
   *
   * It reuses the bucket's already-recorded picture, so a thumbnail costs one draw and one encode
   * rather than a scene rebuild, and the caller decides how often to ask. The bounds let the
   * caller fit the layer into the square. Returns null when no picture is available yet.
   */
  renderThumbnail(
    rootId: NodeId,
    size: number,
    bounds: { x: number; y: number; width: number; height: number },
  ): string | null {
    // Only a bucket holding exactly this root can be previewed truthfully: with more top-level
    // layers than the renderer's bucket budget, a bucket holds several roots and its picture would
    // show the neighbours too, so the row keeps its placeholder instead of a misleading preview.
    const bucket = this.buckets.find((candidate) => candidate.roots.length === 1 && candidate.roots[0] === rootId)
    if (bucket === undefined) return null
    if (bucket.picture === null) this.recordBucket(bucket)
    if (bucket.picture === null) return null

    const surface = this.kit.MakeSurface(size, size)
    if (surface === null) return null
    try {
      const canvas = surface.getCanvas()
      canvas.clear(this.kit.TRANSPARENT)
      const scale = Math.min(
        size / Math.max(bounds.width, 1),
        size / Math.max(bounds.height, 1),
      )
      const offsetX = (size - bounds.width * scale) / 2
      const offsetY = (size - bounds.height * scale) / 2
      canvas.save()
      canvas.translate(offsetX - bounds.x * scale, offsetY - bounds.y * scale)
      canvas.scale(scale, scale)
      canvas.drawPicture(bucket.picture)
      canvas.restore()
      const image = surface.makeImageSnapshot()
      const bytes = image.encodeToBytes()
      image.delete()
      if (bytes === null) return null
      return `data:image/png;base64,${base64FromBytes(bytes)}`
    } catch {
      return null
    } finally {
      surface.dispose()
    }
  }

  /**
   * Renders one artboard into a PNG data URL for the React export preview (Phase 10.3).
   *
   * It draws the same recorded bucket pictures the canvas draws, clipped to the artboard, into an
   * offscreen surface capped at `maxSize`. It reads no React and mutates no document state; the
   * caller creates it only while the dialog is open, so the allocation is bounded and released
   * with the surface.
   */
  renderArtboard(artboardId: string | null, maxSize: number): string | null {
    const artboard =
      this.artboards.find((candidate) => candidate.id === artboardId) ?? this.artboards[0]
    if (artboard === undefined) return null
    const scale = Math.min(
      maxSize / Math.max(artboard.width, 1),
      maxSize / Math.max(artboard.height, 1),
      1,
    )
    const width = Math.max(1, Math.round(artboard.width * scale))
    const height = Math.max(1, Math.round(artboard.height * scale))
    const surface = this.kit.MakeSurface(width, height)
    if (surface === null) return null
    try {
      this.drawArtboard(surface.getCanvas(), artboard, scale, scale, true)
      const image = surface.makeImageSnapshot()
      const bytes = image.encodeToBytes()
      image.delete()
      if (bytes === null) return null
      return `data:image/png;base64,${base64FromBytes(bytes)}`
    } catch {
      return null
    } finally {
      surface.dispose()
    }
  }

  /**
   * Draws one artboard's recorded buckets into `canvas`, scaled and clipped to the page. Both the
   * React preview and raster export call it, so the two can never draw different pictures.
   */
  private drawArtboard(
    canvas: Canvas,
    artboard: { x: number; y: number; width: number; height: number },
    scaleX: number,
    scaleY: number,
    whiteBackground: boolean,
  ): void {
    canvas.clear(this.kit.TRANSPARENT)
    canvas.save()
    canvas.scale(scaleX, scaleY)
    canvas.translate(-artboard.x, -artboard.y)
    if (whiteBackground) {
      canvas.drawRect(
        this.kit.XYWHRect(artboard.x, artboard.y, artboard.width, artboard.height),
        this.paintFor('fill', '#ffffff', 0, 1),
      )
    }
    for (const bucket of this.buckets) {
      if (bucket.picture === null) this.recordBucket(bucket)
      if (bucket.picture !== null) canvas.drawPicture(bucket.picture)
    }
    canvas.restore()
  }

  /**
   * Encodes one artboard as PNG or JPEG bytes at exactly `width` x `height` pixels (raster export,
   * FILE-03). The caller has already checked the size against `rasterSize`; a surface that cannot
   * be allocated returns null. JPEG has no alpha, so it always gets the white page behind it; WebP keeps alpha. The
   * bundled CanvasKit build has no JPEG encoder, so JPEG pixels go through the browser's own
   * encoder. The surface is created for this call and disposed in `finally`, so nothing is retained.
   */
  async exportArtboardBytes(
    artboardId: string | null,
    options: { width: number; height: number; format: 'png' | 'jpeg' | 'webp'; quality: number; transparent: boolean },
  ): Promise<Uint8Array | null> {
    const artboard = this.artboards.find((candidate) => candidate.id === artboardId) ?? this.artboards[0]
    if (artboard === undefined) return null
    const surface = this.kit.MakeSurface(options.width, options.height)
    if (surface === null) return null
    try {
      const white = options.format === 'jpeg' || !options.transparent
      this.drawArtboard(
        surface.getCanvas(),
        artboard,
        options.width / Math.max(artboard.width, 1),
        options.height / Math.max(artboard.height, 1),
        white,
      )
      const image = surface.makeImageSnapshot()
      try {
        if (options.format === 'png') return image.encodeToBytes(this.kit.ImageFormat.PNG, 100)
        const pixels = image.readPixels(0, 0, {
          width: options.width,
          height: options.height,
          colorType: this.kit.ColorType.RGBA_8888,
          alphaType: this.kit.AlphaType.Unpremul,
          colorSpace: this.kit.ColorSpace.SRGB,
        })
        if (pixels === null) return null
        const target = new OffscreenCanvas(options.width, options.height)
        const context = target.getContext('2d')
        if (context === null) return null
        context.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer as ArrayBuffer, pixels.byteOffset, pixels.byteLength), options.width, options.height), 0, 0)
        const blob = await target.convertToBlob({ type: options.format === 'jpeg' ? 'image/jpeg' : 'image/webp', quality: options.quality / 100 })
        return new Uint8Array(await blob.arrayBuffer())
      } finally {
        image.delete()
      }
    } catch {
      return null
    } finally {
      surface.dispose()
    }
  }

  /** Measured box for a text node (issue #16). The editor uses this so selection bounds match
   * the glyphs that are actually drawn; it returns null when no font is loaded, and callers
   * fall back to the shared estimate.
   */
  measureTextBox(
    family: string,
    fontSize: number,
    lineHeight: number,
    text: string,
    orientation: 'horizontal' | 'vertical' = 'horizontal',
  ): { width: number; height: number } | null {
    const font = this.fontFor(family, fontSize)
    if (font === null) return null
    const lines = text.split('\n')
    let width = 0
    for (const line of lines) {
      if (line.length === 0) continue
      width = Math.max(width, this.measureLine(font, line))
    }
    // Illustrator's point-text bounds are the ink box: ascent + descent for the first line and the
    // leading for every extra one, not lines x leading.
    if (orientation === 'vertical') {
      // Characters stack downward, one font size per row, one column per line.
      return {
        width: Math.max(1, lines.length * fontSize),
        height: Math.max(1, Math.max(...lines.map((line) => line.length), 1) * fontSize),
      }
    }
    const metrics = font.getMetrics()
    const inkHeight = metrics.descent - metrics.ascent
    const height = inkHeight + (Math.max(1, lines.length) - 1) * lineHeight
    return { width: Math.max(1, width), height: Math.max(1, height) }
  }

  /** Draws one frame and returns its submission time. */
  render(
    viewport: { zoom: number; panX: number; panY: number },
    selection: Array<{ x: number; y: number; width: number; height: number }> = [],
  ): number {
    const started = performance.now()
    this.viewport = viewport
    const canvas = this.surface.getCanvas()
    // The pasteboard around the page is grey, so the page reads as a bounded sheet rather than an
    // infinite white board; the pages themselves are painted white inside the viewport transform.
    canvas.clear(this.kit.Color4f(0.106, 0.106, 0.122, 1))
    canvas.save()
    canvas.translate(viewport.panX, viewport.panY)
    canvas.scale(viewport.zoom, viewport.zoom)
    this.drawArtboards(canvas)
    for (const bucket of this.buckets) {
      if (bucket.picture === null) this.recordBucket(bucket)
      if (bucket.picture !== null) canvas.drawPicture(bucket.picture)
    }
    // Selection outlines are drawn outside the pictures so they stay crisp and are
    // never baked into a recording.
    if (selection.length > 0) {
      const paint = this.selectionPaintFor(viewport.zoom)
      for (const rect of selection) {
        canvas.drawRect(this.kit.XYWHRect(rect.x, rect.y, rect.width, rect.height), paint)
      }
    }
    canvas.restore()
    this.surface.flush()
    const elapsed = performance.now() - started
    this.lastRenderMs = elapsed
    this.frameTimes.push(elapsed)
    if (this.frameTimes.length > FRAME_SAMPLES) this.frameTimes.shift()
    return elapsed
  }

  /** Recreates the surface at a new size; recorded pictures survive. */
  resize(width: number, height: number): void {
    this.surface.dispose()
    const surface =
      this.context === null
        ? this.kit.MakeSurface(width, height)
        : this.kit.MakeOnScreenGLSurface(this.context, width, height, this.kit.ColorSpace.SRGB)
    if (surface === null) throw new Error('CanvasKit could not recreate the surface after resize.')
    this.surface = surface
  }

  stats(): RenderStats {
    const sorted = [...this.frameTimes].sort((left, right) => left - right)
    const index = sorted.length === 0 ? 0 : Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1)
    return {
      buckets: this.buckets.length,
      shapes: this.shapes,
      lastRenderMs: this.lastRenderMs,
      p95RenderMs: sorted[index] ?? 0,
      lastBuildMs: this.lastBuildMs,
      substitutedFonts: [...this.substituted],
      missingAssets: [...this.missingAssets],
      decodedAssets: this.images.size,
    }
  }

  /** Paints each artboard page, so multiple pages are visibly separate (issue #67). */
  private drawArtboards(canvas: Canvas): void {
    if (this.artboards.length === 0) return
    const zoom = this.viewport?.zoom ?? 1
    const page = this.paintFor('fill', '#ffffff', 0, 1)
    const edge = this.pageEdgePaintFor(zoom)
    // A soft shadow keeps the page edge legible on the grey pasteboard at any zoom.
    const shadow = this.paintFor('fill', '#000000', 0, 0.28)
    for (const artboard of this.artboards) {
      const rect = this.kit.XYWHRect(artboard.x, artboard.y, artboard.width, artboard.height)
      canvas.drawRect(
        this.kit.XYWHRect(artboard.x + 2 / zoom, artboard.y + 3 / zoom, artboard.width, artboard.height),
        shadow,
      )
      canvas.drawRect(rect, page)
      if (this.grid.visible) this.drawGrid(canvas, artboard, zoom)
      canvas.drawRect(rect, edge)
    }
  }

  /** Builds a clip or mask outline as a Skia path in world coordinates. */
  private outlinePath(clip: { points: Array<{ x: number; y: number }>; x: number; y: number; scaleX: number; scaleY: number }): Path {
    const builder = new this.kit.PathBuilder()
    const first = clip.points[0]
    if (first === undefined) return builder.detach()
    builder.moveTo(clip.x + first.x * clip.scaleX, clip.y + first.y * clip.scaleY)
    for (const point of clip.points.slice(1)) {
      builder.lineTo(clip.x + point.x * clip.scaleX, clip.y + point.y * clip.scaleY)
    }
    builder.close()
    return builder.detach()
  }

  /**
   * Opens one transparency boundary. A group layer composites its subtree as a unit; a mask layer
   * builds a one-value luminance field (opaque outside and 1 − luminance inside when inverted); the
   * following maskContent layer composites the group's content into that field with SrcIn.
   */
  private openLayer(recording: Canvas, layer: SceneLayer): void {
    if (layer.kind === 'group') {
      const paint = new this.kit.Paint()
      paint.setColor(this.kit.Color4f(1, 1, 1, 1))
      if (layer.opacity < 1) paint.setAlphaf(Math.max(0, Math.min(1, layer.opacity)))
      if (layer.blendMode !== null) paint.setBlendMode(this.blendModeFor(layer.blendMode))
      recording.saveLayer(paint)
      paint.delete()
      return
    }
    if (layer.kind === 'maskContent') {
      const paint = new this.kit.Paint()
      paint.setColor(this.kit.Color4f(1, 1, 1, 1))
      paint.setBlendMode(this.kit.BlendMode.SrcIn)
      recording.saveLayer(paint)
      paint.delete()
      return
    }
    const mask = layer
    const clamped = Math.max(0, Math.min(1, mask.luma))
    recording.saveLayer()
    const path = this.outlinePath(mask)
    if (mask.invert) {
      // Start opaque everywhere, then cut the mask's luminance out of the field.
      const cover = new this.kit.Paint()
      cover.setColor(this.kit.Color4f(1, 1, 1, 1))
      recording.drawRect(this.kit.XYWHRect(-100000, -100000, 200000, 200000), cover)
      cover.delete()
      const cut = new this.kit.Paint()
      cut.setAntiAlias(true)
      cut.setColor(this.kit.Color4f(1, 1, 1, 1))
      cut.setAlphaf(clamped)
      cut.setBlendMode(this.kit.BlendMode.DstOut)
      recording.drawPath(path, cut)
      cut.delete()
    } else {
      const maskPaint = new this.kit.Paint()
      maskPaint.setAntiAlias(true)
      maskPaint.setColor(this.kit.Color4f(1, 1, 1, 1))
      maskPaint.setAlphaf(clamped)
      recording.drawPath(path, maskPaint)
      maskPaint.delete()
    }
    path.delete()
  }

  /**
   * Knockout groups: erase what is beneath this member before it paints, so siblings do not blend
   * with each other. The member's own fill and stroke silhouettes are cleared with DstOut and then
   * the member is drawn normally, which keeps its internal fill/stroke compositing intact.
   */
  private eraseKnockout(recording: Canvas, shape: SceneShape, path: Path): void {
    if (!(shape.opacity > 0) || shape.kind === 'text' || shape.kind === 'image') return
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setColor(this.kit.Color4f(1, 1, 1, 1))
    paint.setBlendMode(this.kit.BlendMode.DstOut)
    if (shape.kind !== 'line') {
      paint.setStyle(this.kit.PaintStyle.Fill)
      recording.drawPath(path, paint)
    }
    const strokes =
      shape.strokes !== null && shape.strokes.length > 0
        ? shape.strokes
        : shape.stroke !== null
          ? [shape.stroke]
          : shape.kind === 'line'
            ? [{ color: shape.fill, width: 2 }]
            : []
    paint.setStyle(this.kit.PaintStyle.Stroke)
    for (const stroke of strokes) {
      if (!(stroke.width > 0)) continue
      paint.setStrokeWidth(stroke.width)
      if (stroke.cap !== undefined) {
        paint.setStrokeCap(
          stroke.cap === 'round' ? this.kit.StrokeCap.Round : stroke.cap === 'square' ? this.kit.StrokeCap.Square : this.kit.StrokeCap.Butt,
        )
      }
      if (stroke.join !== undefined) {
        paint.setStrokeJoin(
          stroke.join === 'round' ? this.kit.StrokeJoin.Round : stroke.join === 'bevel' ? this.kit.StrokeJoin.Bevel : this.kit.StrokeJoin.Miter,
        )
      }
      recording.drawPath(path, paint)
    }
    paint.delete()
  }

  private recordBucket(bucket: Bucket): void {
    const recorder = new this.kit.PictureRecorder()
    const recording = recorder.beginRecording(this.kit.XYWHRect(0, 0, 4096, 4096))
    // Group transparency and masks are boundaries that span every shape of their group; the scene
    // keeps a group's shapes contiguous, so a run with the same layer chain opens one set of layers.
    const openLayers: SceneLayer[] = []
    for (let index = 0; index < bucket.shapes.length; index += 1) {
      const shape = bucket.shapes[index]
      const path = bucket.paths[index]
      let shared = 0
      while (shared < openLayers.length && shared < shape.layers.length && openLayers[shared].id === shape.layers[shared].id) {
        shared += 1
      }
      for (let depth = openLayers.length - 1; depth >= shared; depth -= 1) recording.restore()
      openLayers.length = shared
      for (let depth = shared; depth < shape.layers.length; depth += 1) {
        this.openLayer(recording, shape.layers[depth])
        openLayers.push(shape.layers[depth])
      }
      // A clipped shape draws inside its group's clip, resolved to world space by the scene
      // builder (issue #71). The clip wraps this shape's own save/restore, so paint state cannot
      // leak between shapes.
      if (shape.clip !== null) {
        recording.save()
        const clipPath = this.outlinePath(shape.clip)
        recording.clipPath(clipPath, this.kit.ClipOp.Intersect, true)
        clipPath.delete()
      }
      recording.save()
      // Rotation is a world-space turn about the shape's own centre, applied outside the translate
      // and scale so it works identically at any scale (issue #120).
      if (shape.rotation !== 0) {
        const centreX = shape.x + (shape.width * shape.scaleX) / 2
        const centreY = shape.y + (shape.height * shape.scaleY) / 2
        recording.translate(centreX, centreY)
        recording.rotate(shape.rotation, 0, 0)
        recording.translate(-centreX, -centreY)
      }
      recording.translate(shape.x, shape.y)
      if (shape.scaleX !== 1 || shape.scaleY !== 1) recording.scale(shape.scaleX, shape.scaleY)
      if (shape.knockout) this.eraseKnockout(recording, shape, path)
      if (shape.kind === 'text') {
        this.drawText(recording, shape)
      } else if (shape.kind === 'image') {
        this.drawImage(recording, shape)
      } else if (shape.kind === 'line') {
        // A segment has no interior: its appearance is the stroke. When a line was created
        // without one (a hand-edited file), fall back to the fill colour so it stays visible.
        if (shape.brushArt !== null) {
          this.drawBrush(recording, shape, path)
        } else if (shape.strokes !== null && shape.strokes.length > 0) {
          for (const layer of shape.strokes) {
            this.drawStroke(recording, shape, path, layer, shape.opacity * layer.opacity, layer.gradient ?? null)
          }
        } else {
          const stroke = shape.stroke ?? { color: shape.fill, width: 2 }
          const gradient = shape.gradientTarget === 'stroke' || shape.gradientTarget === 'both' ? shape.gradient : null
          this.drawStroke(recording, shape, path, stroke, shape.opacity, gradient)
        }
      } else {
        if (shape.effects !== null) {
          for (const effect of shape.effects) {
            if (effect.type === 'dropShadow') recording.drawPath(path, this.shadowPaintFor(effect))
            else if (effect.type === 'glow') recording.drawPath(path, this.glowPaintFor(effect))
          }
        }
        const blurEffect = shape.effects?.find((effect) => effect.type === 'blur') ?? null
        const blurPaint = blurEffect === null ? null : this.blurPaintFor(blurEffect.radius)
        if (blurPaint !== null) recording.saveLayer(blurPaint)
        if (shape.fills !== null && shape.fills.length > 0) {
          for (const layer of shape.fills) {
            if (layer.gradient !== undefined) {
              const paint = this.gradientPaintFor(shape, layer.gradient, shape.opacity * shape.fillOpacity * layer.opacity, layer.blendMode)
              recording.drawPath(path, paint)
              paint.delete()
            } else {
              recording.drawPath(path, this.paintFor('fill', layer.color, 0, shape.opacity * shape.fillOpacity * layer.opacity, { blend: layer.blendMode }))
            }
          }
        } else if (shape.pattern === null && shape.mesh !== null) {
          this.drawMeshFill(recording, shape, path)
        } else if (shape.pattern === null && shape.freeform !== null) {
          this.drawFreeformFill(recording, shape, path)
        } else {
          const fill = this.fillPaintFor(shape)
          recording.drawPath(path, fill.paint)
          if (fill.owned) fill.paint.delete()
        }
        if (shape.brushArt !== null) {
          this.drawBrush(recording, shape, path)
        } else if (shape.strokes !== null && shape.strokes.length > 0) {
          for (const layer of shape.strokes) {
            this.drawStroke(recording, shape, path, layer, shape.opacity * layer.opacity, layer.gradient ?? null)
          }
        } else if (shape.stroke !== null && shape.stroke.width > 0) {
          if (!this.drawVariableStroke(recording, shape)) {
            const gradient = shape.gradientTarget === 'stroke' || shape.gradientTarget === 'both' ? shape.gradient : null
            this.drawStroke(recording, shape, path, shape.stroke, shape.opacity, gradient)
          }
        }
        if (blurPaint !== null) recording.restore()
      }
      recording.restore()
      if (shape.clip !== null) recording.restore()
    }
    for (let depth = openLayers.length - 1; depth >= 0; depth -= 1) recording.restore()
    bucket.picture?.delete()
    bucket.picture = recorder.finishRecordingAsPicture()
    recorder.delete()
  }

  /**
   * Stamps a brush's art along a shape's stroke path (Phase 7.4). The art is one vector shape; the
   * shape's stroke width sets the stamp scale, and stamps are spaced by the scaled art width. This
   * is a stamping art brush: it follows the path tangent but does not stretch one copy around it.
   */
  private drawBrush(recording: Canvas, shape: SceneShape, path: Path): void {
    const art = shape.brushArt
    if (art === null) return
    const strokeWidth = shape.strokes?.[0]?.width ?? shape.stroke?.width ?? 2
    const width = Math.max(1, strokeWidth)
    const scale = Math.max(0.02, Math.min(20, width / Math.max(1, art.height)))
    const step = Math.max(1, art.width * scale)
    const artPath = this.makePath(art)
    let stamps = 0
    const measure = new this.kit.ContourMeasureIter(path, false, 1)
    let contour = measure.next()
    while (contour !== null && stamps < 500) {
      const length = contour.length()
      const spacing = Math.max(1, Math.min(step, length))
      for (let distance = spacing / 2; distance <= length && stamps < 500; distance += spacing) {
        const point = contour.getPosTan(distance)
        const angle = (Math.atan2(point[3], point[2]) * 180) / Math.PI
        recording.save()
        recording.translate(point[0], point[1])
        recording.rotate(angle, 0, 0)
        recording.scale(scale, scale)
        recording.translate(-art.width / 2, -art.height / 2)
        if (art.kind !== 'line') {
          const fill = this.fillPaintFor(art)
          recording.drawPath(artPath, fill.paint)
          if (fill.owned) fill.paint.delete()
        }
        if (art.strokes !== null && art.strokes.length > 0) {
          for (const layer of art.strokes) {
            this.drawStroke(recording, art, artPath, layer, art.opacity * layer.opacity, layer.gradient ?? null)
          }
        } else if (art.stroke !== null && art.stroke.width > 0) {
          const gradient = art.gradientTarget === 'stroke' || art.gradientTarget === 'both' ? art.gradient : null
          this.drawStroke(recording, art, artPath, art.stroke, art.opacity, gradient)
        }
        recording.restore()
        stamps += 1
      }
      contour.delete()
      contour = measure.next()
    }
    measure.delete()
    artPath.delete()
  }

  /**
   * A stroke whose width varies along the path (Phase 5.5): an outline is built from the anchors
   * and the per-anchor multipliers and filled with the stroke colour. Returns true when it painted,
   * so the caller skips the uniform stroke. Curves are flattened; alignment and dashes are not
   * applied to a profile.
   */
  private drawVariableStroke(recording: Canvas, shape: SceneShape): boolean {
    const stroke = shape.stroke
    const profile = stroke?.widthProfile
    if (stroke === null || profile === undefined || profile.length < 2 || shape.kind !== 'path' || shape.anchors === null) return false
    const { points, halfWidths } = flattenedWithWidths(shape.anchors, shape.closed, profile, stroke.width)
    if (points.length < 2) return true
    const builder = new this.kit.PathBuilder()
    if (shape.closed) {
      const ring = variableRing(points, halfWidths)
      if (ring === null) return false
      builder.moveTo(ring.outer[0].x, ring.outer[0].y)
      for (const point of ring.outer.slice(1)) builder.lineTo(point.x, point.y)
      builder.close()
      builder.moveTo(ring.inner[0].x, ring.inner[0].y)
      for (const point of ring.inner.slice(1)) builder.lineTo(point.x, point.y)
      builder.close()
    } else {
      const outline = variableOutline(points, halfWidths)
      builder.moveTo(outline[0].x, outline[0].y)
      for (const point of outline.slice(1)) builder.lineTo(point.x, point.y)
      builder.close()
    }
    const outlinePath = builder.detach()
    outlinePath.setFillType(this.kit.FillType.EvenOdd)
    const paint = this.paintFor('fill', stroke.color, 0, shape.opacity)
    recording.drawPath(outlinePath, paint)
    outlinePath.delete()
    return true
  }

  /**
   * Draws a text node line by line (issue #16): the box is the node's measured width, the
   * leading is its line height, and alignment places each line inside the box.
   */
  private drawText(recording: Canvas, shape: SceneShape): void {
    const text = shape.text
    if (text === null || text.content.length === 0) return
    const font = this.fontFor(text.fontFamily, text.fontSize)
    if (font === null) return
    const paint = this.paintFor('fill', shape.fill, 0, shape.opacity * shape.fillOpacity)
    if (text.textPath !== null) {
      // Text on a path: each glyph is placed at its arc distance with the tangent angle, so curves
      // turn the letters. The path is a copy in the text node's space (Phase 6.3).
      const points = flattenPath(text.textPath, text.textPathClosed).map((entry) => ({ x: entry.x, y: entry.y }))
      const glyphs = layoutTextOnPath(text.content, points, text.textPathClosed, (character) => this.measureLine(font, character))
      for (const glyph of glyphs) {
        recording.save()
        recording.translate(glyph.x, glyph.y)
        recording.rotate(glyph.angle, 0, 0)
        recording.drawText(glyph.character, -glyph.advance / 2, 0, paint, font)
        recording.restore()
      }
      return
    }
    // Skia's ascent is negative above the baseline, so `-ascent` is the baseline offset.
    const baseline = -font.getMetrics().ascent
    if (text.orientation === 'vertical') {
      const rows = text.content.split('\n')
      for (let column = 0; column < rows.length; column += 1) {
        const characters = Array.from(rows[column])
        for (let row = 0; row < characters.length; row += 1) {
          recording.drawText(characters[row], column * text.fontSize, row * text.fontSize + baseline, paint, font)
        }
      }
      return
    }
    const lines =
      text.textType === 'area'
        ? wrapText(text.content, shape.width, (line) => this.measureLine(font, line))
        : text.content.split('\n')
    // Area text is a fixed frame: wrapping happens inside it and anything past the height is clipped,
    // which is Illustrator's area-text behaviour rather than growing the box.
    if (text.textType === 'area') {
      recording.save()
      recording.clipRect(this.kit.XYWHRect(0, 0, shape.width, shape.height), this.kit.ClipOp.Intersect, true)
    }
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]
      if (line.length === 0) continue
      const width = this.measureLine(font, line)
      const left =
        text.align === 'center' ? (shape.width - width) / 2 : text.align === 'right' ? shape.width - width : 0
      recording.drawText(line, left, index * text.lineHeight + baseline, paint, font)
    }
    if (text.textType === 'area') recording.restore()
  }

  /**
   * Draws an image asset into the node's box (issue #17). A missing or undecodable asset is
   * drawn as a light placeholder frame — Illustrator shows a box for a missing link too — and
   * is reported through `missingAssets` rather than disappearing silently.
   */
  private drawImage(recording: Canvas, shape: SceneShape): void {
    const assetId = shape.assetId
    const image = assetId === null ? undefined : this.images.get(assetId)
    if (image === undefined) {
      if (assetId !== null) this.missingAssets.add(assetId)
      recording.drawRect(
        this.kit.XYWHRect(0, 0, shape.width, shape.height),
        this.paintFor('fill', '#d9d3cc', 0, shape.opacity),
      )
      return
    }
    const crop = shape.crop ?? { x: 0, y: 0, width: 1, height: 1 }
    const source = this.kit.XYWHRect(
      image.width() * crop.x,
      image.height() * crop.y,
      image.width() * crop.width,
      image.height() * crop.height,
    )
    const destination = this.kit.XYWHRect(0, 0, shape.width, shape.height)
    const mask = shape.maskAssetId === null ? undefined : this.images.get(shape.maskAssetId)
    if (mask === undefined) {
      if (shape.maskAssetId !== null) this.missingAssets.add(shape.maskAssetId)
      recording.drawImageRect(image, source, destination, this.paintFor('fill', '#ffffff', 0, shape.opacity), false)
      return
    }
    recording.saveLayer()
    recording.drawImageRect(image, source, destination, this.paintFor('fill', '#ffffff', 0, shape.opacity), false)
    const maskPaint = new this.kit.Paint()
    maskPaint.setAntiAlias(true)
    maskPaint.setBlendMode(this.kit.BlendMode.DstIn)
    recording.drawImageRect(mask, this.kit.XYWHRect(0, 0, mask.width(), mask.height()), destination, maskPaint, false)
    maskPaint.delete()
    recording.restore()
  }

  /** Width of one line, from the font's own glyph advances. */
  private measureLine(font: Font, line: string): number {
    const glyphs = font.getGlyphIDs(line)
    const widths = font.getGlyphWidths(glyphs)
    let total = 0
    for (let index = 0; index < widths.length; index += 1) total += widths[index]
    return total
  }

  /**
   * Every shape kind as a Skia path. The point-based kinds come from `shapeGeometry`, the same
   * module the canvas uses for its drag preview, so the preview and the drawn shape agree.
   * Shapes with a stroke and no fill (a line) are stroked by the caller.
   */
  private makePath(shape: SceneShape): Path {
    const builder = new this.kit.PathBuilder()
    if (shape.kind === 'ellipse') {
      builder.addOval(this.kit.XYWHRect(0, 0, shape.width, shape.height))
    } else if (shape.kind === 'rect') {
      const radius = clampCornerRadius(shape.width, shape.height, shape.cornerRadius)
      if (radius > 0) {
        builder.addRRect(
          this.kit.RRectXY(this.kit.XYWHRect(0, 0, shape.width, shape.height), radius, radius),
        )
      } else {
        builder.addRect(this.kit.XYWHRect(0, 0, shape.width, shape.height))
      }
    } else if (shape.kind === 'path' && shape.anchors !== null && shape.anchors.length >= 2) {
      const anchors = shape.anchors
      builder.moveTo(anchors[0].x, anchors[0].y)
      const segments = shape.closed ? anchors.length : anchors.length - 1
      for (let index = 0; index < segments; index += 1) {
        const a = anchors[index]
        const b = anchors[(index + 1) % anchors.length]
        builder.cubicTo(a.x + a.outX, a.y + a.outY, b.x + b.inX, b.y + b.inY, b.x, b.y)
      }
      if (shape.closed) builder.close()
      for (const contour of shape.subpaths ?? []) {
        if (contour.length < 2) continue
        const startPoint = contour[0]
        builder.moveTo(startPoint.x, startPoint.y)
        for (let index = 0; index < contour.length; index += 1) {
          const from = contour[index]
          const to = contour[(index + 1) % contour.length]
          builder.cubicTo(from.x + from.outX, from.y + from.outY, to.x + to.inX, to.y + to.inY, to.x, to.y)
        }
        builder.close()
      }
    } else {
      const points = outlinePoints(shape)
      if (points !== null && points.length > 0) {
        builder.moveTo(points[0].x, points[0].y)
        for (const point of points.slice(1)) builder.lineTo(point.x, point.y)
        // A line stays open; every other point-based kind closes its outline.
        if (shape.kind !== 'line') builder.close()
      }
    }
    // Text draws glyphs instead of a path; an empty path keeps the per-shape array aligned.
    const path = builder.detach()
    if (shape.kind === 'path' && shape.fillRule === 'evenodd') path.setFillType(this.kit.FillType.EvenOdd)
    builder.delete()
    this.ownedPaths.push(path)
    return path
  }

  private paintFor(
    kind: 'fill' | 'stroke',
    value: string,
    strokeWidth = 0,
    opacity = 1,
    options: { cap?: StrokeCap; join?: StrokeJoin; blend?: BlendMode } = {},
  ): Paint {
    const rounded = Math.round(opacity * 100) / 100
    const key = `${kind}:${value}:${strokeWidth}:${rounded}:${options.cap ?? '-'}:${options.join ?? '-'}:${options.blend ?? '-'}`
    const cached = this.paintCache.get(key)
    if (cached) return cached
    if (this.paintCache.size >= MAX_PAINTS) {
      for (const paint of this.paintCache.values()) paint.delete()
      this.paintCache.clear()
    }
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setColor(this.color(value))
    if (rounded < 1) paint.setAlphaf(rounded)
    if (kind === 'stroke') {
      paint.setStyle(this.kit.PaintStyle.Stroke)
      paint.setStrokeWidth(strokeWidth)
      if (options.cap !== undefined) {
        paint.setStrokeCap(
          options.cap === 'round' ? this.kit.StrokeCap.Round : options.cap === 'square' ? this.kit.StrokeCap.Square : this.kit.StrokeCap.Butt,
        )
      }
      if (options.join !== undefined) {
        paint.setStrokeJoin(
          options.join === 'round' ? this.kit.StrokeJoin.Round : options.join === 'bevel' ? this.kit.StrokeJoin.Bevel : this.kit.StrokeJoin.Miter,
        )
      }
    }
    if (options.blend !== undefined) paint.setBlendMode(this.blendModeFor(options.blend))
    this.paintCache.set(key, paint)
    return paint
  }

/**
 * The fill paint for a shape: a solid colour, or a gradient built in the node's own box (issue #70).
 * A gradient paint is created per recorded shape and released after the draw, which stores the
 * paint by value — so no gradient shader outlives the bucket.
 */
  private fillPaintFor(shape: SceneShape): { paint: Paint; owned: boolean } {
    if (shape.pattern !== null) {
      const paint = this.patternPaintFor(shape)
      if (paint !== null) return { paint, owned: true }
    }
    if (shape.gradient === null) {
      return {
        paint: this.paintFor('fill', shape.fill, 0, shape.opacity * shape.fillOpacity, { blend: shape.blendMode ?? undefined }),
        owned: false,
      }
    }
    return {
      paint: this.gradientPaintFor(shape, shape.gradient, shape.opacity * shape.fillOpacity, shape.blendMode ?? undefined),
      owned: true,
    }
  }

  /**
   * A pattern-filled paint (Phase 7.4). The tile is generated once per motif/colour/scale and kept
   * as a repeating shader; pattern coordinates are the shape's own box, so the pattern moves and
   * scales with the object.
   */
  private patternPaintFor(shape: SceneShape): Paint | null {
    if (shape.pattern === null) return null
    const shader = this.patternShaderFor(shape.pattern)
    if (shader === null) return null
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setShader(shader)
    if (shape.opacity * shape.fillOpacity < 1) paint.setAlphaf(Math.round(shape.opacity * shape.fillOpacity * 100) / 100)
    if (shape.blendMode !== null) paint.setBlendMode(this.blendModeFor(shape.blendMode))
    return paint
  }

  private patternShaderFor(pattern: Pattern): Shader | null {
    const key = `${pattern.motif}:${pattern.foreground}:${pattern.background}:${pattern.scale}`
    const cached = this.patternShaders.get(key)
    if (cached !== undefined) return cached
    const size = Math.max(2, Math.min(128, Math.round(pattern.scale)))
    const surface = this.kit.MakeSurface(size, size)
    if (surface === null) return null
    const canvas = surface.getCanvas()
    const foreground = new this.kit.Paint()
    foreground.setAntiAlias(true)
    foreground.setColor(this.color(pattern.foreground))
    const background = new this.kit.Paint()
    background.setAntiAlias(true)
    background.setColor(this.color(pattern.background))
    canvas.drawRect(this.kit.XYWHRect(0, 0, size, size), background)
    const half = size / 2
    switch (pattern.motif) {
      case 'dots': {
        canvas.drawCircle(half, half, Math.max(1, size * 0.2), foreground)
        break
      }
      case 'stripes': {
        canvas.drawRect(this.kit.XYWHRect(0, 0, half, size), foreground)
        break
      }
      case 'grid': {
        const line = Math.max(1, size * 0.12)
        canvas.drawRect(this.kit.XYWHRect(0, 0, size, line), foreground)
        canvas.drawRect(this.kit.XYWHRect(0, 0, line, size), foreground)
        break
      }
      case 'checks': {
        canvas.drawRect(this.kit.XYWHRect(0, 0, half, half), foreground)
        canvas.drawRect(this.kit.XYWHRect(half, half, half, half), foreground)
        break
      }
    }
    foreground.delete()
    background.delete()
    const image = surface.makeImageSnapshot()
    const shader = image.makeShaderOptions(
      this.kit.TileMode.Repeat,
      this.kit.TileMode.Repeat,
      this.kit.FilterMode.Linear,
      this.kit.MipmapMode.None,
    )
    image.delete()
    surface.delete()
    if (this.patternShaders.size >= 32) {
      for (const old of this.patternShaders.values()) old.delete()
      this.patternShaders.clear()
    }
    this.patternShaders.set(key, shader)
    return shader
  }

  /**
   * Freeform gradients (Phase 7.5): the renderer bakes an inverse-distance-weighted colour field
   * into a small image once per point set and clips it to the shape. The image is cached and
   * bounded; the document only holds the points.
   */
  private drawFreeformFill(recording: Canvas, shape: SceneShape, path: Path): void {
    const image = this.freeformImage(shape.freeform ?? [])
    if (image === null) return
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    if (shape.opacity * shape.fillOpacity < 1) paint.setAlphaf(Math.round(shape.opacity * shape.fillOpacity * 100) / 100)
    if (shape.blendMode !== null) paint.setBlendMode(this.blendModeFor(shape.blendMode))
    recording.save()
    recording.clipPath(path, this.kit.ClipOp.Intersect, true)
    recording.drawImageRect(
      image,
      this.kit.XYWHRect(0, 0, 64, 64),
      this.kit.XYWHRect(0, 0, shape.width, shape.height),
      paint,
      true,
    )
    recording.restore()
    paint.delete()
  }

  private freeformImage(stops: Array<{ x: number; y: number; color: string }>): Image | null {
    if (stops.length < 2) return null
    const key = JSON.stringify(stops)
    const cached = this.freeformImages.get(key)
    if (cached !== undefined) return cached
    const size = 64
    const data = new Uint8ClampedArray(size * size * 4)
    const colors = stops.map((stop) => toRgb(stop.color) ?? { r: 0, g: 0, b: 0 })
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const u = (x + 0.5) / size
        const v = (y + 0.5) / size
        let weightSum = 0
        let r = 0
        let g = 0
        let b = 0
        for (let index = 0; index < stops.length; index += 1) {
          const stop = stops[index]
          const dx = u - stop.x
          const dy = v - stop.y
          const weight = 1 / (dx * dx + dy * dy + 0.0001)
          const color = colors[index]
          weightSum += weight
          r += color.r * weight
          g += color.g * weight
          b += color.b * weight
        }
        const offset = (y * size + x) * 4
        data[offset] = Math.round(r / weightSum)
        data[offset + 1] = Math.round(g / weightSum)
        data[offset + 2] = Math.round(b / weightSum)
        data[offset + 3] = 255
      }
    }
    const image = this.kit.MakeImage(
      {
        width: size,
        height: size,
        colorType: this.kit.ColorType.RGBA_8888,
        alphaType: this.kit.AlphaType.Unpremul,
        colorSpace: this.kit.ColorSpace.SRGB,
      },
      data,
      size * 4,
    )
    if (image === null) return null
    if (this.freeformImages.size >= 16) {
      for (const old of this.freeformImages.values()) old.delete()
      this.freeformImages.clear()
    }
    this.freeformImages.set(key, image)
    return image
  }

  private drawMeshFill(recording: Canvas, shape: SceneShape, path: Path): void {
    const mesh = shape.mesh
    if (mesh === null) return
    const image = this.meshImage(mesh)
    if (image === null) return
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    if (shape.opacity * shape.fillOpacity < 1) paint.setAlphaf(Math.round(shape.opacity * shape.fillOpacity * 100) / 100)
    if (shape.blendMode !== null) paint.setBlendMode(this.blendModeFor(shape.blendMode))
    recording.save()
    recording.clipPath(path, this.kit.ClipOp.Intersect, true)
    recording.drawImageRect(
      image,
      this.kit.XYWHRect(0, 0, 96, 96),
      this.kit.XYWHRect(0, 0, shape.width, shape.height),
      paint,
      true,
    )
    recording.restore()
    paint.delete()
  }

  private meshImage(mesh: MeshGradient): Image | null {
    const key = JSON.stringify(mesh)
    const cached = this.meshImages.get(key)
    if (cached !== undefined) return cached
    const size = 96
    const data = new Uint8ClampedArray(size * size * 4)
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const color = meshColorAt(mesh, (x + 0.5) / size, (y + 0.5) / size)
        const offset = (y * size + x) * 4
        data[offset] = color.r
        data[offset + 1] = color.g
        data[offset + 2] = color.b
        data[offset + 3] = 255
      }
    }
    const image = this.kit.MakeImage(
      {
        width: size,
        height: size,
        colorType: this.kit.ColorType.RGBA_8888,
        alphaType: this.kit.AlphaType.Unpremul,
        colorSpace: this.kit.ColorSpace.SRGB,
      },
      data,
      size * 4,
    )
    if (image === null) return null
    if (this.meshImages.size >= 16) {
      for (const old of this.meshImages.values()) old.delete()
      this.meshImages.clear()
    }
    this.meshImages.set(key, image)
    return image
  }

  /** A fresh paint for one gradient layer, in the node's own box, released after its draw. */
  private gradientPaintFor(
    shape: SceneShape,
    gradient: FillGradient,
    opacity: number,
    blend: BlendMode | undefined,
  ): Paint {
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setShader(this.shaderFor(shape, gradient))
    if (opacity < 1) paint.setAlphaf(Math.round(opacity * 100) / 100)
    if (blend !== undefined) paint.setBlendMode(this.blendModeFor(blend))
    return paint
  }

  /** The gradient shader for a shape in its own box. */
  private shaderFor(shape: SceneShape, gradient: FillGradient): Shader {
    const colors = shaderColors(gradient.stops.map((stop) => stop.color))
    const positions = gradient.stops.map((stop) => stop.offset)
    const start: number[] = [gradient.from.x * shape.width, gradient.from.y * shape.height]
    const end: number[] = [gradient.to.x * shape.width, gradient.to.y * shape.height]
    return gradient.type === 'radial'
      ? this.kit.Shader.MakeRadialGradient(start, Math.max(1, Math.hypot(end[0] - start[0], end[1] - start[1])), colors, positions, this.kit.TileMode.Clamp)
      : this.kit.Shader.MakeLinearGradient(start, end, colors, positions, this.kit.TileMode.Clamp)
  }

  /**
   * The stroke paint for one stroke or stack layer, with its ends, dashes, gradient, and blend.
   *
   * A plain layer reuses the cached paint. A dash pattern, gradient, or blend mode is specific to
   * that layer, so those get a fresh paint and the caller releases it after recording.
   */
  private strokePaintFor(
    shape: SceneShape,
    stroke: { color: string; width: number; cap?: StrokeCap; join?: StrokeJoin; dash?: number[]; blendMode?: BlendMode },
    opacity: number,
    gradient: FillGradient | null,
  ): { paint: Paint; owned: boolean } {
    const dashed = stroke.dash !== undefined && stroke.dash.length > 0
    const shader = gradient === null ? null : this.shaderFor(shape, gradient)
    if (!dashed && shader === null && stroke.blendMode === undefined) {
      return {
        paint: this.paintFor('stroke', stroke.color, stroke.width, opacity, { cap: stroke.cap, join: stroke.join }),
        owned: false,
      }
    }
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setColor(this.color(stroke.color))
    if (opacity < 1) paint.setAlphaf(Math.round(opacity * 100) / 100)
    paint.setStyle(this.kit.PaintStyle.Stroke)
    paint.setStrokeWidth(stroke.width)
    if (stroke.cap !== undefined) {
      paint.setStrokeCap(stroke.cap === 'round' ? this.kit.StrokeCap.Round : stroke.cap === 'square' ? this.kit.StrokeCap.Square : this.kit.StrokeCap.Butt)
    }
    if (stroke.join !== undefined) {
      paint.setStrokeJoin(stroke.join === 'round' ? this.kit.StrokeJoin.Round : stroke.join === 'bevel' ? this.kit.StrokeJoin.Bevel : this.kit.StrokeJoin.Miter)
    }
    if (stroke.blendMode !== undefined) paint.setBlendMode(this.blendModeFor(stroke.blendMode))
    if (dashed) paint.setPathEffect(this.kit.PathEffect.MakeDash((stroke.dash ?? []).slice(), 0))
    if (shader !== null) paint.setShader(shader)
    return { paint, owned: true }
  }

  /**
   * Paints one stroke, honouring its alignment. Inside and outside alignment clip the stroke to the
   * outline and draw at double width, so the half that shows is the half the user asked for. An open
   * contour has no interior to clip against, so it stays centred.
   */
  private drawStroke(
    recording: Canvas,
    shape: SceneShape,
    path: Path,
    stroke: {
      color: string
      width: number
      cap?: StrokeCap
      join?: StrokeJoin
      dash?: number[]
      align?: 'center' | 'inside' | 'outside'
      blendMode?: BlendMode
    },
    opacity: number,
    gradient: FillGradient | null = null,
  ): void {
    if (!(stroke.width > 0) || opacity <= 0) return
    const align = stroke.align ?? 'center'
    const open = shape.kind === 'line' || (shape.kind === 'path' && !shape.closed)
    const clipped = align !== 'center' && !open && shape.kind !== 'text' && shape.kind !== 'image'
    const paint = this.strokePaintFor(
      shape,
      { ...stroke, width: clipped ? stroke.width * 2 : stroke.width },
      opacity,
      gradient,
    )
    if (!clipped) {
      recording.drawPath(path, paint.paint)
    } else {
      recording.save()
      recording.clipPath(path, align === 'inside' ? this.kit.ClipOp.Intersect : this.kit.ClipOp.Difference, true)
      recording.drawPath(path, paint.paint)
      recording.restore()
    }
    if (paint.owned) paint.paint.delete()
  }

  /** Maps a document blend mode onto Skia's, for the small set Vectr supports. */
  private blendModeFor(mode: BlendMode): CanvasBlendMode {
    switch (mode) {
      case 'multiply':
        return this.kit.BlendMode.Multiply
      case 'screen':
        return this.kit.BlendMode.Screen
      case 'overlay':
        return this.kit.BlendMode.Overlay
      case 'darken':
        return this.kit.BlendMode.Darken
      case 'lighten':
        return this.kit.BlendMode.Lighten
      case 'color-dodge':
        return this.kit.BlendMode.ColorDodge
      case 'color-burn':
        return this.kit.BlendMode.ColorBurn
      case 'hard-light':
        return this.kit.BlendMode.HardLight
      case 'soft-light':
        return this.kit.BlendMode.SoftLight
      case 'difference':
        return this.kit.BlendMode.Difference
      case 'exclusion':
        return this.kit.BlendMode.Exclusion
      case 'hue':
        return this.kit.BlendMode.Hue
      case 'saturation':
        return this.kit.BlendMode.Saturation
      case 'color':
        return this.kit.BlendMode.Color
      case 'luminosity':
        return this.kit.BlendMode.Luminosity
      default:
        return this.kit.BlendMode.SrcOver
    }
  }

  /** Grid lines inside one page: a line every spacing units, a stronger one every ten. */
  private drawGrid(canvas: Canvas, artboard: ArtboardRect, zoom: number): void {
    const spacing = this.grid.spacing * zoom
    if (spacing < 4) return
    const minor = this.paintFor('stroke', '#e7e8ee', 0, 1)
    minor.setStrokeWidth(1 / zoom)
    const major = this.paintFor('stroke', '#cfd2dc', 0, 1)
    major.setStrokeWidth(1 / zoom)
    canvas.save()
    const page = new this.kit.PathBuilder()
    page.addRect(this.kit.XYWHRect(artboard.x, artboard.y, artboard.width, artboard.height))
    canvas.clipPath(page.detach(), this.kit.ClipOp.Intersect, true)
    let index = 1
    for (let x = artboard.x + this.grid.spacing; x < artboard.x + artboard.width; x += this.grid.spacing) {
      const paint = index % 10 === 0 ? major : minor
      canvas.drawLine(x, artboard.y, x, artboard.y + artboard.height, paint)
      index += 1
    }
    index = 1
    for (let y = artboard.y + this.grid.spacing; y < artboard.y + artboard.height; y += this.grid.spacing) {
      const paint = index % 10 === 0 ? major : minor
      canvas.drawLine(artboard.x, y, artboard.x + artboard.width, y, paint)
      index += 1
    }
    canvas.restore()
  }

  /** A one-screen-pixel page edge, kept crisp by scaling the width with the zoom. */
  private pageEdgePaintFor(zoom: number): Paint {
    const key = `page-edge:${zoom}`
    const cached = this.paintCache.get(key)
    if (cached) return cached
    const paint = new this.kit.Paint()
    paint.setAntiAlias(true)
    paint.setColor(this.color('#55555f'))
    paint.setStyle(this.kit.PaintStyle.Stroke)
    paint.setStrokeWidth(1 / zoom)
    this.paintCache.set(key, paint)
    return paint
  }

  /** One-pixel selection outline, drawn independently of zoom. */
  private selectionPaintFor(zoom: number): Paint {
    const key = `selection:${zoom}`
    const cached = this.paintCache.get(key)
    if (cached) return cached
    if (this.paintCache.size >= MAX_PAINTS) {
      for (const paint of this.paintCache.values()) paint.delete()
      this.paintCache.clear()
    }
    const paint = new this.kit.Paint()
    paint.setAntiAlias(false)
    paint.setStyle(this.kit.PaintStyle.Stroke)
    paint.setStrokeWidth(1 / Math.max(zoom, 0.0001))
    paint.setColor(this.color('#7c5cff'))
    this.paintCache.set(key, paint)
    return paint
  }

  private color(value: string): Color {
    const cached = this.colorCache.get(value)
    if (cached) return cached
    const hex = value.replace('#', '')
    const color = this.kit.Color(
      Number.parseInt(hex.slice(0, 2) || '00', 16),
      Number.parseInt(hex.slice(2, 4) || '00', 16),
      Number.parseInt(hex.slice(4, 6) || '00', 16),
      255,
    )
    this.colorCache.set(value, color)
    return color
  }

  /**
   * A boolean of the given scene shapes, as scene-space polygons (Phase 5.4). Curves are flattened at
   * the document tolerance and the result is polygonal; that limitation is deliberate and documented.
   */
  booleanPolygonsForShapes(shapes: SceneShape[], mode: BooleanMode): Polygon[] {
    const polygons = shapes.map((shape) => this.scenePolygon(shape)).filter((polygon) => polygon.length >= 3)
    return booleanPolygons(this.kit, polygons, mode)
  }

  /** Boolean of the selected shapes that keeps curves: inputs are built as scene-space Skia paths. */
  booleanShapesCurved(shapes: SceneShape[], mode: BooleanMode): ReturnType<typeof booleanPaths> {
    const paths = shapes.map((shape) => this.scenePathFor(shape)).filter((path): path is NonNullable<typeof path> => path !== null)
    try {
      if (paths.length < 2) return []
      return booleanPaths(this.kit, paths, mode)
    } finally {
      for (const path of paths) path.delete()
    }
  }

  /** A shape as a scene-space Skia path with its curves intact. */
  private scenePathFor(shape: SceneShape): Path | null {
    const builder = new this.kit.PathBuilder()
    const point = (local: { x: number; y: number }) => {
      const placed = { x: shape.x + local.x * shape.scaleX, y: shape.y + local.y * shape.scaleY }
      if (shape.rotation === 0) return placed
      const centre = { x: shape.x + (shape.width * shape.scaleX) / 2, y: shape.y + (shape.height * shape.scaleY) / 2 }
      return rotatePoint(placed, centre, shape.rotation)
    }
    const cubicSegment = (from: { x: number; y: number; outX: number; outY: number }, to: { x: number; y: number; inX: number; inY: number }) => {
      const c1 = point({ x: from.x + from.outX, y: from.y + from.outY })
      const c2 = point({ x: to.x + to.inX, y: to.y + to.inY })
      const end = point({ x: to.x, y: to.y })
      builder.cubicTo(c1.x, c1.y, c2.x, c2.y, end.x, end.y)
    }
    if (shape.kind === 'path' && shape.anchors !== null && shape.anchors.length >= 2) {
      const anchors = shape.anchors
      const startPoint = point({ x: anchors[0].x, y: anchors[0].y })
      builder.moveTo(startPoint.x, startPoint.y)
      const segments = shape.closed ? anchors.length : anchors.length - 1
      for (let index = 0; index < segments; index += 1) {
        cubicSegment(anchors[index], anchors[(index + 1) % anchors.length])
      }
      if (shape.closed) builder.close()
      for (const contour of shape.subpaths ?? []) {
        if (contour.length < 2) continue
        const startPoint = point({ x: contour[0].x, y: contour[0].y })
        builder.moveTo(startPoint.x, startPoint.y)
        for (let index = 0; index < contour.length; index += 1) {
          cubicSegment(contour[index], contour[(index + 1) % contour.length])
        }
        builder.close()
      }
    } else if (shape.kind === 'ellipse') {
      const kappa = 0.5522847498
      // Four cubic quarters: right → bottom → left → top, in local unit coordinates.
      const centre = point({ x: shape.width / 2, y: shape.height / 2 })
      builder.moveTo(centre.x + (shape.width / 2) * shape.scaleX, centre.y)
      const quarters = [
        { from: { x: 1, y: 0 }, c1: { x: 1, y: kappa }, c2: { x: 1 - kappa, y: 1 }, to: { x: 0, y: 1 } },
        { from: { x: 0, y: 1 }, c1: { x: -kappa, y: 1 }, c2: { x: -1, y: 1 - kappa }, to: { x: -1, y: 0 } },
        { from: { x: -1, y: 0 }, c1: { x: -1, y: -kappa }, c2: { x: -1 + kappa, y: -1 }, to: { x: 0, y: -1 } },
        { from: { x: 0, y: -1 }, c1: { x: kappa, y: -1 }, c2: { x: 1, y: -1 + kappa }, to: { x: 1, y: 0 } },
      ]
      const unit = (value: { x: number; y: number }) => {
        const local = { x: shape.width / 2 + (value.x * shape.width) / 2, y: shape.height / 2 + (value.y * shape.height) / 2 }
        return point(local)
      }
      for (const quarter of quarters) {
        const c1 = unit(quarter.c1)
        const c2 = unit(quarter.c2)
        const end = unit(quarter.to)
        builder.cubicTo(c1.x, c1.y, c2.x, c2.y, end.x, end.y)
      }
      builder.close()
    } else {
      const polygon = this.scenePolygon(shape)
      if (polygon.length < 3) return null
      builder.moveTo(polygon[0].x, polygon[0].y)
      for (const vertex of polygon.slice(1)) builder.lineTo(vertex.x, vertex.y)
      builder.close()
    }
    const path = builder.detach()
    // Path ops fill by nonzero; a compound's hole needs its even-odd rule carried into the path.
    if (shape.fillRule === 'evenodd') path.setFillType(this.kit.FillType.EvenOdd)
    return path
  }

  /** Unites a set of scene polygons, for the Shape Builder's touched regions. */
  unitePolygons(polygons: Polygon[]): Polygon[] {
    return booleanPolygons(this.kit, polygons, 'unite')
  }

  /** A shape's outline offset by a distance, as anchors (Phase 5.6 Offset Path). */
  offsetShape(shape: SceneShape, distance: number): ReturnType<typeof flattenPath> | null {
    const polygon = this.scenePolygon(shape)
    if (polygon.length < 3) return null
    const open = shape.kind === 'line' || (shape.kind === 'path' && !shape.closed)
    if (open) {
      const offsetPoints = offsetSide(polygon, distance)
      return offsetPoints.map((point) => ({ x: point.x, y: point.y }))
    }
    const offsetPoints = offsetRing(polygon, distance)
    return offsetPoints.map((point) => ({ x: point.x, y: point.y }))
  }

  /** True when a scene point is inside the shape's fill, honouring a compound's even-odd hole. */
  pointInShape(shape: SceneShape, point: { x: number; y: number }): boolean {
    if (shape.kind === 'text' || shape.kind === 'image' || shape.kind === 'line') return false
    if (shape.kind === 'path' && shape.anchors !== null) {
      const contours = [shape.anchors, ...(shape.subpaths ?? [])].map((contour) => flattenPath(contour, true))
      const hits = contours.filter((contour) => polygonContains(contour, point)).length
      return shape.fillRule === 'evenodd' ? hits % 2 === 1 : hits > 0
    }
    const polygon = this.scenePolygon(shape)
    return polygon.length >= 3 && polygonContains(polygon, point)
  }

  /** A shape's outline as a scene polygon, for compound-path contours (Phase 5.6). */
  outlineFillForShape(shape: SceneShape): Polygon | null {
    const polygon = this.scenePolygon(shape)
    return polygon.length >= 3 ? polygon : null
  }

  /**
   * The contours a stroke covers, for Outline Stroke: one polygon for an open shape, and an outer
   * plus inner ring for a closed one (drawn as a compound with an even-odd hole).
   */
  outlineStrokeContours(shape: SceneShape): Polygon[] {
    if (shape.stroke === null || shape.stroke.width <= 0) return []
    const polygon = this.scenePolygon(shape)
    const open = shape.kind === 'line' || (shape.kind === 'path' && !shape.closed)
    if (open) {
      const outline = strokeOutline(polygon, shape.stroke.width)
      return outline.length >= 3 ? [outline] : []
    }
    const ring = strokeRing(polygon, shape.stroke.width)
    return ring === null ? [] : [ring.outer, ring.inner]
  }

  /** The divided face containing a scene point, for the Live Paint bucket (Phase 5.4). */
  regionAt(shapes: SceneShape[], point: { x: number; y: number }): Polygon | null {
    const faces = this.divideShapes(shapes)
    return faces.find((face) => polygonContains(face, point)) ?? null
  }

  /** Divide: the selected shapes split into non-overlapping faces (Phase 5.4). */
  divideShapes(shapes: SceneShape[]): Polygon[] {
    const polygons = shapes.map((shape) => this.scenePolygon(shape)).filter((polygon) => polygon.length >= 3)
    return dividePolygons(this.kit, polygons)
  }

  /** A shape's outline in scene coordinates, flattened. */
  private scenePolygon(shape: SceneShape): Polygon {
    // outlinePoints deliberately returns null for the primitives; sample those here.
    const local =
      shape.kind === 'path' && shape.anchors !== null
        ? flattenPath(shape.anchors, true)
        : shape.kind === 'line'
          ? []
          : shape.kind === 'rect'
            ? rectPolygon(shape.width, shape.height, clampCornerRadius(shape.width, shape.height, shape.cornerRadius))
            : shape.kind === 'ellipse'
              ? ellipsePolygon(shape.width, shape.height)
              : outlinePoints(shape) ?? []
    if (local.length === 0) return []
    const centre = { x: shape.x + (shape.width * shape.scaleX) / 2, y: shape.y + (shape.height * shape.scaleY) / 2 }
    const points = local.map((point: { x: number; y: number }) => {
      const placed = { x: shape.x + point.x * shape.scaleX, y: shape.y + point.y * shape.scaleY }
      return shape.rotation === 0 ? placed : rotatePoint(placed, centre, shape.rotation)
    })
    return points
  }

  /** Releases every owned Skia object, the surface, and the GPU/WASM context. */
  dispose(): void {
    for (const bucket of this.buckets) {
      bucket.picture?.delete()
      for (const path of bucket.paths) path.delete()
    }
    this.buckets = []
    this.ownedPaths.length = 0
    for (const font of this.fonts.values()) font.delete()
    this.fonts.clear()
    this.typeface?.delete()
    this.typeface = null
    for (const image of this.images.values()) image.delete()
    this.images.clear()
    this.missingAssets.clear()
    for (const paint of this.paintCache.values()) paint.delete()
    this.paintCache.clear()
    this.colorCache.clear()
    for (const shader of this.patternShaders.values()) shader.delete()
    this.patternShaders.clear()
    for (const image of this.freeformImages.values()) image.delete()
    this.freeformImages.clear()
    for (const image of this.meshImages.values()) image.delete()
    this.meshImages.clear()
    this.surface.dispose()
    if (this.context) {
      this.context.releaseResourcesAndAbandonContext()
      this.context.delete()
      this.context = null
    }
    if (this.webglHandle !== null) this.kit.deleteContext(this.webglHandle)
  }
}

/** A rectangle as a polygon; a rounded corner is sampled at eight steps. */
function rectPolygon(width: number, height: number, radius: number): Array<{ x: number; y: number }> {
  if (radius <= 0) {
    return [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: height },
      { x: 0, y: height },
    ]
  }
  const points: Array<{ x: number; y: number }> = []
  const corners = [
    { cx: width - radius, cy: radius, from: -Math.PI / 2, to: 0 },
    { cx: width - radius, cy: height - radius, from: 0, to: Math.PI / 2 },
    { cx: radius, cy: height - radius, from: Math.PI / 2, to: Math.PI },
    { cx: radius, cy: radius, from: Math.PI, to: (3 * Math.PI) / 2 },
  ]
  for (const corner of corners) {
    for (let step = 0; step <= 8; step += 1) {
      const angle = corner.from + ((corner.to - corner.from) * step) / 8
      points.push({ x: corner.cx + Math.cos(angle) * radius, y: corner.cy + Math.sin(angle) * radius })
    }
  }
  return points
}

/** An ellipse as a 64-point polygon. */
function ellipsePolygon(width: number, height: number): Array<{ x: number; y: number }> {
  const rx = width / 2
  const ry = height / 2
  const points: Array<{ x: number; y: number }> = []
  for (let step = 0; step < 64; step += 1) {
    const angle = (step / 64) * Math.PI * 2
    points.push({ x: rx + rx * Math.cos(angle), y: ry + ry * Math.sin(angle) })
  }
  return points
}

/** Base64 for thumbnail/preview data URLs; chunked so a larger encode cannot blow the call stack. */
export function base64FromBytes(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk))
  }
  return btoa(binary)
}

/** Reads a bundled asset's byte size without retaining it. */
async function readAssetBytes(url: string): Promise<number | null> {
  try {
    const response = await fetch(new URL(url, document.baseURI).href)
    if (!response.ok) return null
    const declared = response.headers.get('content-length')
    if (declared !== null) return Number(declared)
    return (await response.arrayBuffer()).byteLength
  } catch {
    return null
  }
}

