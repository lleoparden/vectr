/**
 * Paint-order scene building for the editor renderer (issue #18).
 *
 * Pure and renderer-free: the document in, an ordered draw list out. Canvas order
 * therefore comes from the tree walk in exactly one place, which is what makes the
 * "paint order equals layer order" acceptance criterion testable without a GPU.
 */

import { artboardRects, type ArtboardRect } from '../doc/artboards.ts'
import { clipPolygon } from '../geom/shapeGeometry.ts'
import { toRgb } from '../geom/color.ts'
import type { PathAnchor } from '../geom/path.ts'
import type { BlendMode, Effect, FillGradient, FillLayer, FreeformStop, MeshGradient, PathFillRule, Pattern, Stroke, StrokeLayer } from '../doc/types.ts'
import { isGroup, isText, type Document, type GroupNode, type ImageCrop, type LayerNode, type LeafNode, type NodeId, type TextAlign } from '../doc/types.ts'

/** Everything the renderer needs to draw one text node (issue #16). */
export type SceneText = {
  content: string
  fontSize: number
  fontFamily: string
  align: TextAlign
  textType: 'point' | 'area'
  textPath: PathAnchor[] | null
  textPathClosed: boolean
  orientation: 'horizontal' | 'vertical'
  lineHeight: number
}

/** A group's clip, resolved to world space so the recorder needs no tree knowledge (issue #71). */
export type SceneClip = {
  points: Array<{ x: number; y: number }>
  x: number
  y: number
  scaleX: number
  scaleY: number
}

/**
 * A group's opacity mask, resolved to world space (Phase 7.2). A solid-fill mask has one luminance
 * inside its outline, so the scene resolves it to `luma` (fill luminance times the mask object's
 * own opacity, before inversion) and keeps the geometry for the renderer.
 */
export type SceneMask = SceneClip & {
  id: string
  luma: number
  invert: boolean
}

/**
 * One transparency boundary around a shape, in document order (outermost first). A group layer
 * composites its subtree as a unit; a mask layer builds the luminance field and its following
 * `maskContent` layer composites the content into that field with SrcIn (Phase 7.2).
 */
export type SceneLayer =
  | { kind: 'group'; id: string; opacity: number; blendMode: BlendMode | null; isolated: boolean; knockout: boolean }
  | ({ kind: 'mask' } & SceneMask)
  | { kind: 'maskContent'; id: string }

export type SceneShape = {
  id: NodeId
  kind: 'rect' | 'ellipse' | 'line' | 'polygon' | 'star' | 'arc' | 'path' | 'text' | 'image'
  /** Top-level ancestor, which is the invalidation unit of the renderer. */
  root: NodeId
  x: number
  y: number
  scaleX: number
  scaleY: number
  /** Degrees, about the shape's own centre in world space (issue #120). */
  rotation: number
  width: number
  height: number
  cornerRadius: number
  /** Line: which corner the segment starts at. */
  lineFrom: 'top-left' | 'top-right'
  /** Polygon sides, or star tips, as the node stores them. */
  sides: number
  /** Star: valley radius as a fraction of the box radius. */
  innerRadius: number
  /** Arc: degrees, counterclockwise from +x, plus whether it closes through the centre. */
  startAngle: number
  sweepAngle: number
  pie: boolean
  /** Present exactly when `kind` is `path`: the anchors, closure, and fill rule. */
  anchors: PathAnchor[] | null
  /** Additional contours of a compound path, when present (Phase 5.6). */
  subpaths: PathAnchor[][] | null
  closed: boolean
  fillRule: PathFillRule | null
  fill: string
  /** Linear gradient paint for the fill, or null for a solid fill (issue #70). */
  gradient: FillGradient | null
  /** Which part the gradient paints: fill, stroke, or both (issue #70). */
  gradientTarget: 'fill' | 'stroke' | 'both' | null
  stroke: Stroke | null
  opacity: number
  /** Fill blend mode, or null for normal (issue #71). */
  blendMode: BlendMode | null
  effects: Effect[] | null
  fills: FillLayer[] | null
  strokes: StrokeLayer[] | null
  /** Present exactly when `kind` is `text`. */
  text: SceneText | null
  /** Present exactly when `kind` is `image`: the asset the renderer must draw. */
  assetId: string | null
  /** The clip in force for this shape, or null (issue #71). */
  clip: SceneClip | null
  /** Transparency boundaries in force, outermost first (Phase 7.2). */
  layers: SceneLayer[]
  /** True when an ancestor group is a knockout group; the renderer erases lower siblings first. */
  knockout: boolean
  /** Resolved pattern swatch painting the fill, or null (Phase 7.4). */
  pattern: Pattern | null
  /** The art brush stamped along the stroke path, or null (Phase 7.4). */
  brushId: string | null
  /** Resolved brush artwork in local coordinates, or null. */
  brushArt: SceneShape | null
  /** Object opacity multiplied into the fill only; 1 when absent. */
  /** Freeform gradient points in the object's box, or null (Phase 7.5). */
  freeform: FreeformStop[] | null
  /** Object opacity multiplied into the fill only; 1 when absent. */
  fillOpacity: number
  /** Rectangular grid mesh gradient, or null (Phase 7.5). */
  mesh: MeshGradient | null
  /** Image-only source crop and optional raster alpha mask. */
  crop: ImageCrop | null
  maskAssetId: string | null
}

export type Scene = {
  revision: number
  /** Artboard pages, in document order, with their derived positions (issue #67). */
  artboards: ArtboardRect[]
  shapes: SceneShape[]
  /** Shapes grouped by top-level root, in paint order; the renderer's buckets. */
  byRoot: Array<{ root: NodeId; shapes: SceneShape[] }>
}

function placedOutline(child: LeafNode, x: number, y: number, scaleX: number, scaleY: number): SceneClip {
  return {
    points: clipPolygon({
      kind: child.type,
      width: child.width,
      height: child.height,
      cornerRadius: child.type === 'rect' ? child.cornerRadius : 0,
      sides: child.type === 'polygon' ? child.sides : child.type === 'star' ? child.points : 0,
      innerRadius: child.type === 'star' ? child.innerRadius : 0,
      startAngle: child.type === 'arc' ? child.startAngle : 0,
      sweepAngle: child.type === 'arc' ? child.sweepAngle : 0,
      pie: child.type === 'arc' ? child.pie : false,
      lineFrom: child.type === 'line' ? child.from : 'top-left',
      anchors: child.type === 'path' ? child.anchors : null,
      closed: child.type === 'path' ? child.closed : false,
    }),
    x: x + child.transform.x * scaleX,
    y: y + child.transform.y * scaleY,
    scaleX: scaleX * child.transform.scaleX,
    scaleY: scaleY * child.transform.scaleY,
  }
}

function walkShapes(
  node: LayerNode,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  opacity: number,
  root: NodeId,
  into: SceneShape[],
  clip: SceneClip | null = null,
  layers: SceneLayer[] = [],
  knockout = false,
  patterns: Map<string, Pattern> = new Map(),
  brushes: Map<string, SceneShape> = new Map(),
): void {
  const nextX = x + node.transform.x * scaleX
  const nextY = y + node.transform.y * scaleY
  const nextScaleX = scaleX * node.transform.scaleX
  const nextScaleY = scaleY * node.transform.scaleY
  if (isGroup(node)) {
    const nextOpacity = opacity * 1
    // A group's clip and opacity mask each resolve one direct child to world space once; the
    // group's descendants inherit both, which is what makes nesting behave.
    let nextClip = clip
    const clipId = node.clipChildId ?? null
    if (clipId !== null) {
      const clipChild = node.children.find((child) => child.id === clipId) ?? null
      if (clipChild !== null && clipChild.type !== 'group') {
        nextClip = placedOutline(clipChild, nextX, nextY, nextScaleX, nextScaleY)
      }
    }
    let nextLayers = layers
    const groupOpacity = node.opacity ?? 1
    const groupBlend = node.blendMode === undefined || node.blendMode === 'normal' ? null : node.blendMode
    const isolated = node.isolated === true
    const isKnockout = node.knockout === true
    const nextKnockout = knockout || isKnockout
    // A transparent, blended, isolated, or knockout group composites as one unit; the layer also
    // contains the children's blend modes, which is what isolation means.
    if (groupOpacity < 1 || groupBlend !== null || isolated || isKnockout) {
      nextLayers = [
        ...nextLayers,
        {
          kind: 'group',
          id: `group:${node.id}`,
          opacity: groupOpacity,
          blendMode: groupBlend,
          isolated,
          knockout: isKnockout,
        },
      ]
    }
    const maskId = node.maskChildId ?? null
    if (maskId !== null) {
      const maskChild = node.children.find((child) => child.id === maskId) ?? null
      if (maskChild !== null && maskChild.type !== 'group' && maskChild.type !== 'line') {
        // A solid fill is uniform, so its luminance is one value; white reveals and black hides.
        const rgb = toRgb(maskChild.style.fill)
        const luminance = rgb === null ? 0 : (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255
        const inverted = node.maskInverted === true
        const mask = {
          ...placedOutline(maskChild, nextX, nextY, nextScaleX, nextScaleY),
          id: `${node.id}:${maskId}`,
          luma: luminance * maskChild.style.opacity,
          invert: inverted,
        }
        nextLayers = [
          ...nextLayers,
          { kind: 'mask', ...mask },
          { kind: 'maskContent', id: `${mask.id}:content` },
        ]
      }
    }
    for (const child of node.children) {
      if (child.hidden) continue
      // Clip and mask objects are not drawn: they define appearance.
      if ((clipId !== null && child.id === clipId) || (maskId !== null && child.id === maskId)) continue
      walkShapes(child, nextX, nextY, nextScaleX, nextScaleY, nextOpacity, root, into, nextClip, nextLayers, nextKnockout, patterns, brushes)
    }
    return
  }
  into.push({
    id: node.id,
    kind: node.type,
    root,
    x: nextX,
    y: nextY,
    rotation: node.transform.rotation,
    scaleX: nextScaleX,
    scaleY: nextScaleY,
    width: node.width,
    height: node.height,
    cornerRadius: node.type === 'rect' ? node.cornerRadius : 0,
    lineFrom: node.type === 'line' ? node.from : 'top-left',
    sides: node.type === 'polygon' ? node.sides : node.type === 'star' ? node.points : 0,
    innerRadius: node.type === 'star' ? node.innerRadius : 0,
    startAngle: node.type === 'arc' ? node.startAngle : 0,
    sweepAngle: node.type === 'arc' ? node.sweepAngle : 0,
    pie: node.type === 'arc' ? node.pie : false,
    anchors: node.type === 'path' ? node.anchors.map((anchor) => ({ ...anchor })) : null,
    subpaths: node.type === 'path' && node.subpaths !== undefined ? node.subpaths.map((contour) => contour.map((anchor) => ({ ...anchor }))) : null,
    closed: node.type === 'path' ? node.closed : false,
    fillRule: node.type === 'path' ? node.fillRule : null,
    fill: node.style.fill,
    gradient: node.style.gradient ?? null,
    gradientTarget: node.style.gradientTarget ?? null,
    pattern: node.style.patternId === undefined ? null : (patterns.get(node.style.patternId) ?? null),
    brushId: node.style.brushId ?? null,
    brushArt: node.style.brushId === undefined ? null : (brushes.get(node.style.brushId) ?? null),
    freeform: node.style.freeform === undefined ? null : node.style.freeform.map((stop) => ({ ...stop })),
    mesh: node.style.mesh === undefined ? null : { ...node.style.mesh, colors: [...node.style.mesh.colors] },
    stroke: node.style.stroke,
    opacity: opacity * node.style.opacity,
    fillOpacity: node.style.fillOpacity ?? 1,
    blendMode: node.style.blendMode ?? null,
    effects: node.style.effects === undefined ? null : node.style.effects.map((effect) => ({ ...effect })),
    fills: node.style.fills === undefined ? null : node.style.fills.map((layer) => ({ ...layer })),
    strokes: node.style.strokes === undefined ? null : node.style.strokes.map((layer) => ({ ...layer })),
    text: isText(node)
      ? {
          content: node.text,
          fontSize: node.fontSize,
          fontFamily: node.fontFamily,
          align: node.align,
          lineHeight: node.lineHeight,
          textType: node.textType === 'area' ? 'area' : 'point',
          textPath: node.textPath === undefined ? null : node.textPath.anchors.map((anchor) => ({ ...anchor })),
          textPathClosed: node.textPath?.closed ?? false,
          orientation: node.orientation === 'vertical' ? 'vertical' : 'horizontal',
        }
      : null,
    clip,
    layers,
    knockout,
    assetId: node.type === 'image' ? node.assetId : null,
    crop: node.type === 'image' ? { ...node.crop } : null,
    maskAssetId: node.type === 'image' ? node.maskAssetId : null,
  })
}

/** Builds the ordered draw list for a document; never returns hidden nodes. */
export function buildScene(document: Document): Scene {
  const shapes: SceneShape[] = []
  const byRoot: Array<{ root: NodeId; shapes: SceneShape[] }> = []
  const patternMap = new Map((document.patterns ?? []).map((pattern) => [pattern.id, pattern]))
  // Brush artwork is resolved once per brush as a separate mini-scene, so stamping never walks the
  // document again and a brush cannot recursively reference another brush.
  const brushScenes = new Map<string, SceneShape>()
  for (const brush of document.brushes ?? []) {
    const root: GroupNode = {
      id: `brush-root:${brush.id}`,
      type: 'group',
      name: 'Brush art',
      transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
      locked: false,
      hidden: false,
      children: [brush.art],
    }
    const artScene = buildScene({ ...document, root, brushes: [], symbols: [] }).shapes[0]
    if (artScene !== undefined) brushScenes.set(brush.id, { ...artScene, brushId: null, brushArt: null })
  }
  for (const root of document.root.children) {
    if (root.hidden) continue
    const rootShapes: SceneShape[] = []
    walkShapes(root, 0, 0, 1, 1, 1, root.id, rootShapes, null, [], false, patternMap, brushScenes)
    shapes.push(...rootShapes)
    byRoot.push({ root: root.id, shapes: rootShapes })
  }
  return { revision: document.revision, artboards: artboardRects(document), shapes, byRoot }
}

/** Root ids in paint order, matching {@link paintOrder} at the top level. */
export function sceneRootIds(scene: Scene): NodeId[] {
  return scene.byRoot.map((bucket) => bucket.root)
}
