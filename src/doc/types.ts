import type { PathAnchor } from '../geom/path.ts'
import type { Cmyk } from '../geom/types.ts'

export type { Cmyk }
export type { PathAnchor }

/**
 * Vectr document model (Phase 1 slice 2, issue #18).
 *
 * The document is the single source of truth: a versioned, renderer-independent
 * layer tree with stable ids, local transforms, and styles. Nothing here knows
 * about Skia, React, or the DOM. Serialization lands in slice #19, so the shape
 * stays JSON-safe (no class instances, no functions, no undefined values).
 */

/** Bump when the persisted shape changes; migration hooks key off this. */
export const FORMAT_VERSION = 28
/** Versions this build still opens. v28 adds fill opacity for SVG import fidelity. */
export const SUPPORTED_FORMAT_VERSION_LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28]

export type NodeId = string

/** Local transform relative to the parent. Rotation is reserved for slice 2b. */
export type Transform = {
  x: number
  y: number
  rotation: number
  scaleX: number
  scaleY: number
}

/** Line ends and corners, Illustrator's Stroke panel terms (issue #69). */
export type StrokeCap = 'butt' | 'round' | 'square'
export type StrokeJoin = 'miter' | 'round' | 'bevel'

/** Where a stroke sits relative to the outline (Illustrator's Stroke panel). */
export type StrokeAlign = 'center' | 'inside' | 'outside'
/** A named colour in the document, optionally defined in CMYK or flagged as a spot ink. */
export type Swatch = { id: string; name: string; color: string; cmyk?: Cmyk; spot?: boolean }

/** The built-in pattern motifs a swatch can paint (Phase 7.4). */
export type PatternMotif = 'dots' | 'stripes' | 'grid' | 'checks'

/** A document pattern swatch: a two-colour tile repeated across a fill. */
export type Pattern = {
  id: string
  name: string
  motif: PatternMotif
  foreground: string
  background: string
  /** Tile edge in scene units, 2..128. */
  scale: number
}

/** Reusable artwork stored in the document (Phase 7.4). The art is never painted directly. */
export type SymbolDefinition = {
  id: string
  name: string
  art: GroupNode
}

/** Reusable single-shape artwork stamped along a stroke path (Phase 7.4). */
export type ArtBrush = {
  id: string
  name: string
  /** Local-space vector artwork; its transform is normalised by the brush command. */
  art: LeafNode
}

/** One colour point of a freeform gradient, normalised to the object's box (Phase 7.5). */
export type FreeformStop = {
  x: number
  y: number
  color: string
}

/**
 * A rectangular grid mesh gradient (Phase 7.5): rows × columns colour nodes evenly spaced in the
 * object's box, interpolated bilinearly between patches.
 */
export type MeshGradient = {
  rows: number
  columns: number
  /** Row-major, length rows × columns. */
  colors: string[]
}

export type Stroke = {
  color: string
  width: number
  cap?: StrokeCap
  join?: StrokeJoin
  /** Dash pattern in scene units, on/off alternating; absent or empty means a solid stroke. */
  dash?: number[]
  /** Centre by default; inside/outside clip the stroke to the outline. */
  align?: StrokeAlign
  /**
   * Multipliers on `width`, one per path anchor, in anchor order (Phase 5.5 width profiles).
   * Absent means a uniform stroke; the first and last values also scale a closed contour's ring.
   */
  widthProfile?: number[]
}

/** A linear gradient in the node's own box, normalised 0..1 (issue #70). */
export type GradientStop = { offset: number; color: string }
/**
 * A gradient in the node's own box, normalised 0..1. `linear` runs from → to; `radial` uses `from` as
 * the centre and the distance to `to` as the radius.
 */
export type FillGradient = {
  type: 'linear' | 'radial'
  stops: GradientStop[]
  from: { x: number; y: number }
  to: { x: number; y: number }
}

/** The blend modes Vectr supports deliberately (issue #71/APP-01); not Illustrator's full set. */
/** Illustrator's standard blend modes, all of which Skia can composite. */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity'
export const BLEND_MODES: BlendMode[] = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
]

export type DropShadow = {
  type: 'dropShadow'
  /** Scene-unit offset; positive x is right, positive y is down. */
  x: number
  y: number
  /** Gaussian blur radius in scene units; 0 is a hard shadow. */
  blur: number
  color: string
  /** 0..1 */
  opacity: number
}

export type Blur = {
  type: 'blur'
  /** Gaussian blur radius in scene units. */
  radius: number
}

/** Non-destructive appearance effects, painted beneath or around the object (Phase 7). */
export type Glow = {
  type: 'glow'
  /** Gaussian radius in scene units. */
  radius: number
  color: string
  /** 0..1 */
  opacity: number
}

export type Effect = DropShadow | Blur | Glow

/**
 * One stroke in a stack (Phase 7.1). It carries the same line style as the single `Stroke`, so a
 * stack is not a lesser stroke: each layer has its own ends, dashes, alignment, and blend.
 */
export type StrokeLayer = {
  color: string
  width: number
  /** 0..1 */
  opacity: number
  blendMode?: BlendMode
  cap?: StrokeCap
  join?: StrokeJoin
  /** Dash pattern in scene units, on/off alternating; absent or empty means solid. */
  dash?: number[]
  /** Centre by default; inside/outside clip the stroke to the outline. */
  align?: StrokeAlign
  /** Paints this layer with a gradient instead of its solid `color` (Phase 7.1). */
  gradient?: FillGradient
}

export type FillLayer = {
  /** CSS hex colour, used when the layer has no gradient. */
  color: string
  /** 0..1 */
  opacity: number
  blendMode?: BlendMode
  /** Paints this layer with a gradient instead of its solid `color` (Phase 7.1). */
  gradient?: FillGradient
}

export type Style = {
  /** CSS hex color, for example `#4f7cff`. */
  fill: string
  /** Optional fill stack painted bottom-to-top; when present it replaces `fill` (Phase 7.1). */
  fills?: FillLayer[]
  /** Optional stroke stack painted bottom-to-top; replaces `stroke` when present (Phase 7.1). */
  strokes?: StrokeLayer[]
  stroke: Stroke | null
  /** When set, it paints the fill and `fill` is the fallback colour (issue #70). */
  gradient?: FillGradient | null
  /** Which part of the object the gradient paints; absent means the fill (issue #70). */
  gradientTarget?: 'fill' | 'stroke' | 'both'
  /** A document pattern that paints the fill; takes precedence over the gradient (Phase 7.4). */
  patternId?: string
  /** An art brush stamped along this object's stroke path (Phase 7.4). */
  brushId?: string
  /** A freeform gradient of colour points; takes precedence over the linear/radial gradient. */
  freeform?: FreeformStop[]
  /** A rectangular grid mesh gradient; takes precedence over freeform and the gradient. */
  mesh?: MeshGradient
  /** How the fill composites with what is beneath it; absent means normal (issue #71). */
  blendMode?: BlendMode
  /** 0..1, applied to the node and its subtree. */
  opacity: number
  /** Fill-only opacity; absent means 1. SVG `fill="none"` imports as 0 (format v28). */
  fillOpacity?: number
  /** Effects painted under the object; absent means none. */
  effects?: Effect[]
}

export type BaseNode = {
  id: NodeId
  name: string
  transform: Transform
  /** Locked nodes are not selectable or transformable. */
  locked: boolean
  hidden: boolean
}

export type RectNode = BaseNode & {
  type: 'rect'
  width: number
  height: number
  cornerRadius: number
  style: Style
}

export type EllipseNode = BaseNode & {
  type: 'ellipse'
  width: number
  height: number
  style: Style
}

/**
 * Straight segment across its box (owner request: the Line Segment tool). `from` picks which
 * corner the segment starts at, so both diagonals are reachable. A line has no fill: its
 * appearance is `style.stroke`, which the tool sets when it creates one.
 */
export type LineNode = BaseNode & {
  type: 'line'
  width: number
  height: number
  from: 'top-left' | 'top-right'
  style: Style
}

/** Regular polygon with 3–60 sides, inscribed in its box (Illustrator's Polygon tool). */
export type PolygonNode = BaseNode & {
  type: 'polygon'
  width: number
  height: number
  sides: number
  style: Style
}

/** Star with 3–60 tips; `innerRadius` is the valley radius as a fraction of the box radius. */
export type StarNode = BaseNode & {
  type: 'star'
  width: number
  height: number
  points: number
  innerRadius: number
  style: Style
}

/**
 * Elliptical arc. Angles are degrees, counterclockwise from +x, as Illustrator's Arc tool labels
 * them; `pie` closes the arc through the centre, which is Illustrator's pie mode.
 */
export type ArcNode = BaseNode & {
  type: 'arc'
  width: number
  height: number
  startAngle: number
  sweepAngle: number
  pie: boolean
  style: Style
}

/** How a closed path decides which regions are inside it (SVG's fill-rule). */
export type PathFillRule = 'nonzero' | 'evenodd'

/**
 * Bézier path (Phase 5.1, issue #137). Anchors live in the node's local box; each anchor's handles
 * are offsets relative to its point. The node's width/height are the anchor bounding box, so the
 * frame, scaling, and rotation work like every other leaf.
 */
export type PathNode = BaseNode & {
  type: 'path'
  width: number
  height: number
  anchors: PathAnchor[]
  /** Additional closed contours in the same node; the first is `anchors` (Phase 5.6 compound). */
  subpaths?: PathAnchor[][]
  closed: boolean
  fillRule: PathFillRule
  style: Style
}

export type TextAlign = 'left' | 'center' | 'right'

/** Plain text (issue #16). Advanced typography stays in Phase 3, as the plan states. */
export type TextNode = BaseNode & {
  type: 'text'
  text: string
  /**
   * 'point' (default) is an auto-sized text object; 'area' keeps the authored box and wraps inside it
   * (Phase 6.2). Absent means point, so v1-v7 files need no migration.
   */
  textType?: 'point' | 'area'
  /**
   * Text that follows a path (Phase 6.3). The anchors are a copy in the text node's own space, so the
   * shape travels with the text object; editing the original path afterwards is not linked yet.
   */
  textPath?: { anchors: PathAnchor[]; closed: boolean }
  /** The whole story for a threaded head frame (Phase 6.4); `text` is the slice this frame shows. */
  threadStory?: string
  /** The next frame in the thread, when this one is linked to another. */
  threadNextId?: NodeId
  /** For a continuation frame, the head it belongs to (live reflow walks back through it). */
  threadHeadId?: NodeId
  /** 'vertical' stacks characters downward and starts a new column per line (Phase 6.7). */
  orientation?: 'horizontal' | 'vertical'
  /** Measured box, so bounds, hit testing, and marquee selection work like any other leaf. */
  width: number
  height: number
  fontSize: number
  fontFamily: string
  align: TextAlign
  lineHeight: number
  /** `style.fill` is the text color; stroke and opacity apply as they do to shapes. */
  style: Style
}

/** Placed raster image (issue #17). The pixels live in the asset registry, keyed by content. */
export type ImageCrop = { x: number; y: number; width: number; height: number }

export type ImageNode = BaseNode & {
  type: 'image'
  /** Content-addressed asset id; the document's `assets` list holds the metadata. */
  assetId: string
  width: number
  height: number
  /** Normalised source rectangle; crop never changes the original asset bytes. */
  crop: ImageCrop
  /** Optional raster alpha mask, also held as a normal document asset. */
  maskAssetId: string | null
  style: Style
}

export type GroupNode = BaseNode & {
  type: 'group'
  /** Paint order: the last child is drawn on top. */
  children: LayerNode[]
  /**
   * A direct child whose geometry clips this group's other children (issue #71). Null means no
   * clip. The clip object keeps its own style and transform and is not drawn on its own.
   */
  clipChildId?: string | null
  /**
   * A direct child whose luminance masks this group's other children (Phase 7.2). The mask object
   * keeps its own style and transform and is not drawn on its own. Null or absent means no mask.
   */
  maskChildId?: string | null
  /** Inverts the opacity mask: black reveals, white hides (Illustrator's Invert Mask). */
  maskInverted?: boolean
  /** Group opacity 0..1; absent means 1. The group composites as a unit (Phase 7.2). */
  opacity?: number
  /** How the group composites with its parent; absent means normal. */
  blendMode?: BlendMode
  /** Contain the children's blend modes inside this group, Illustrator's Isolate Blending. */
  isolated?: boolean
  /**
   * Knockout group: each direct child knocks out the parts of its siblings beneath it instead of
   * blending with them. Only vector-shape children are supported (Phase 7.2).
   */
  knockout?: boolean
  /** When set, this group is an instance of a document symbol (Phase 7.4). */
  symbolId?: string
}

export type LayerNode =
  | RectNode
  | EllipseNode
  | LineNode
  | PolygonNode
  | StarNode
  | ArcNode
  | PathNode
  | TextNode
  | ImageNode
  | GroupNode
export type ShapeNode = RectNode | EllipseNode | LineNode | PolygonNode | StarNode | ArcNode | PathNode
/** Anything that occupies a rectangular box in the tree and can be transformed by itself. */
export type LeafNode = ShapeNode | TextNode | ImageNode

/**
 * A page. `x`/`y` are optional: a file written before pages could be placed has none, and the layout
 * then flows it after the previous page. A dragged page stores where it was put.
 */
/** A guide line: a position in scene units on one axis (issue #67). */
export type Guide = { id: string; axis: 'x' | 'y'; position: number }

export type Artboard = { id: string; name: string; width: number; height: number; x?: number; y?: number }

/** Asset descriptors stay here for later slices; slice 5 fills them in. */
export type AssetRef = {
  id: string
  mimeType: string
  byteLength: number
  width: number
  height: number
  /** Absolute path selected through the desktop picker; omitted assets are embedded. */
  sourcePath?: string
}

export type Document = {
  formatVersion: number
  /** Incremented by every applied command, so renderers can invalidate caches. */
  revision: number
  id: string
  name: string
  artboards: Artboard[]
  /** The document root is always a group, which keeps tree code uniform. */
  root: GroupNode
  assets: AssetRef[]
  /** Guide lines; absent in files written before guides existed. */
  guides?: Guide[]
  /** Named colours; absent in files written before swatches existed. */
  swatches?: Swatch[]
  /** Pattern swatches; absent in files written before patterns existed (Phase 7.4). */
  patterns?: Pattern[]
  /** Symbol definitions; absent in files written before symbols existed (Phase 7.4). */
  symbols?: SymbolDefinition[]
  /** Art brushes; absent in files written before brushes existed (Phase 7.4). */
  brushes?: ArtBrush[]
}

export function createTransform(x = 0, y = 0): Transform {
  return { x, y, rotation: 0, scaleX: 1, scaleY: 1 }
}

export function createStyle(fill = '#4f7cff'): Style {
  return { fill, stroke: null, opacity: 1 }
}

export function isGroup(node: LayerNode): node is GroupNode {
  return node.type === 'group'
}

/** Shapes and text: leaves with a box, a style, and no children. */
export function isLeaf(node: LayerNode): node is LeafNode {
  return node.type !== 'group'
}

export function isShape(node: LayerNode): node is ShapeNode {
  return (
    node.type === 'rect' ||
    node.type === 'ellipse' ||
    node.type === 'line' ||
    node.type === 'polygon' ||
    node.type === 'star' ||
    node.type === 'arc' ||
    node.type === 'path'
  )
}

export function isText(node: LayerNode): node is TextNode {
  return node.type === 'text'
}

export function isImage(node: LayerNode): node is ImageNode {
  return node.type === 'image'
}

/**
 * Nodes that carry a fill: shapes and text. An image's pixels are its appearance, and a line has
 * no interior — its appearance is its stroke — so neither is offered a fill control.
 */
export function supportsFill(node: LayerNode): node is Exclude<ShapeNode, LineNode> | TextNode {
  return isShape(node) && node.type !== 'line' ? true : node.type === 'text'
}

/** A path is editable as anchors rather than by its corner widget. */
export function isPath(node: LayerNode): node is PathNode {
  return node.type === 'path'
}

/** Local bounds of a node, ignoring its children and transform. */
export function nodeSize(node: LayerNode): { width: number; height: number } {
  return isGroup(node) ? { width: 0, height: 0 } : { width: node.width, height: node.height }
}
