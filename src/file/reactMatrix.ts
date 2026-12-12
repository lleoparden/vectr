/**
 * The React compiler's support matrix (Phase 10.4).
 *
 * One registry is the source of truth for what the compiler maps, approximates, or leaves out. The
 * compiler's fidelity warnings read their text from here, `docs/COMPILER.md` renders its table from
 * here (`npm run matrix`), and the preview dialog lists the rows a document actually hits. A test
 * keeps all three in step, so the published matrix cannot drift from the compiler.
 */

export type MatrixStatus = 'supported' | 'partial' | 'fallback' | 'not-exported'

export type MatrixRow = {
  id: string
  capability: string
  mapping: string
  status: MatrixStatus
  /** Limits worth naming beside the status. */
  note?: string
  /** True when hitting this row drops the whole component rather than approximating it. */
  omitsComponent?: boolean
  /** The fidelity warning the compiler emits for this row; absent for rows that never warn. */
  warning?: (...details: string[]) => string
}

export const MATRIX: readonly MatrixRow[] = [
  { id: 'rect-ellipse', capability: 'Rect, ellipse', mapping: '`div` with Tailwind size/radius/background; ellipse `rounded-full`', status: 'supported' },
  { id: 'corner-radius', capability: 'Corner radius', mapping: '`rounded-[Npx]`', status: 'supported' },
  { id: 'solid-fill', capability: 'Solid fill', mapping: '`bg-[#hex]`', status: 'supported' },
  { id: 'gradient-fill', capability: 'Linear/radial fill gradient', mapping: 'CSS `backgroundImage` on boxes; SVG `<defs>` + `fill="url(#...)"` on SVG shapes', status: 'supported' },
  { id: 'stroke', capability: 'Stroke', mapping: 'Tailwind `border-[Npx] border-[#hex]` on boxes; SVG stroke attrs on paths, including stroke gradients', status: 'supported', note: 'first stroke layer' },
  { id: 'opacity-blend', capability: 'Opacity, blend mode', mapping: 'Inline `opacity`, `mixBlendMode`', status: 'supported' },
  { id: 'effects', capability: 'Drop shadow / glow / blur', mapping: 'Inline `boxShadow`, `filter: blur()`', status: 'supported' },
  { id: 'text', capability: 'Text', mapping: '`<p>` with font size/family/line height/align/colour; newlines preserved', status: 'supported' },
  { id: 'svg-shapes', capability: 'Line, polygon, star, arc, path', mapping: 'Inline `<svg>` with geometry from the document', status: 'supported' },
  { id: 'groups', capability: 'Groups', mapping: 'Positioned wrapper; child components', status: 'supported' },
  { id: 'clip-mask', capability: 'Vector clipping masks', mapping: 'Group `clipChildId` becomes a `<clipPath>` from the leaf\'s geometry and transform', status: 'supported', note: 'one leaf clip child' },
  { id: 'images', capability: 'Images', mapping: '`<img src="./assets/...">` with a content-addressed file beside the TSX', status: 'supported' },
  { id: 'effects-svg', capability: 'Effects combined with SVG paths', mapping: 'CSS on the wrapping `<svg>`', status: 'partial' },
  { id: 'fill-stack', capability: 'Fill stacks', mapping: 'First fill layer', status: 'partial', warning: () => 'Only the first fill layer is exported.' },
  { id: 'stroke-stack', capability: 'Stroke stacks', mapping: 'First stroke layer', status: 'partial', warning: () => 'Only the first stroke layer is exported.' },
  { id: 'box-stroke-gradient', capability: 'Stroke gradients on boxes', mapping: 'Solid stroke colour', status: 'fallback', warning: () => 'Box stroke gradients fall back to the solid stroke colour.' },
  { id: 'pattern', capability: 'Pattern fills', mapping: 'Solid fill', status: 'fallback', warning: () => 'Pattern fills fall back to the solid fill.' },
  { id: 'freeform-mesh', capability: 'Freeform/mesh gradients', mapping: 'Solid fill', status: 'fallback', warning: () => 'Freeform/mesh gradients fall back to the solid fill.' },
  { id: 'brush', capability: 'Art brushes', mapping: 'Not emitted', status: 'not-exported', warning: () => 'Art-brush strokes are not exported.' },
  { id: 'text-path', capability: 'Text on a path', mapping: 'Straight text', status: 'fallback', warning: () => 'Text on a path is exported as straight text.' },
  { id: 'text-vertical', capability: 'Vertical text', mapping: 'Horizontal text', status: 'fallback', warning: () => 'Vertical text is exported horizontally.' },
  { id: 'text-thread', capability: 'Threaded text', mapping: 'Independent frames', status: 'fallback', warning: () => 'Threaded text is exported as independent frames.' },
  { id: 'text-gradient', capability: 'Text gradients', mapping: 'Solid fill', status: 'fallback', warning: () => 'Text gradients fall back to the solid fill.' },
  { id: 'image-crop', capability: 'Image crop', mapping: 'Full asset', status: 'fallback', warning: (name) => `Image ${name} is cropped; the full asset is exported.` },
  { id: 'image-raster-mask', capability: 'Raster masks', mapping: 'Not emitted', status: 'not-exported', warning: (name) => `Image ${name} has a raster mask that is not exported.` },
  { id: 'asset-missing', omitsComponent: true, capability: 'Image without an exportable asset', mapping: 'Component omitted', status: 'not-exported', warning: (name, id) => `Image ${name} has no exportable asset descriptor (${id}).` },
  { id: 'clip-group', capability: 'Group as clipping mask', mapping: 'Not emitted', status: 'not-exported', warning: () => 'A group cannot be used as a clipping mask in exported output.' },
  { id: 'clip-shape', capability: 'Line or open arc as clipping mask', mapping: 'Not emitted', status: 'not-exported', warning: (type) => `A ${type} cannot be used as a clipping mask in exported output.` },
  { id: 'opacity-mask', capability: 'Opacity masks', mapping: 'Not emitted', status: 'not-exported', warning: () => 'Opacity masks are not exported.' },
  { id: 'knockout', capability: 'Knockout groups', mapping: 'Not emitted', status: 'not-exported', warning: () => 'Knockout groups are not exported.' },
  { id: 'group-rotation', capability: 'Group rotation', mapping: 'Not emitted', status: 'not-exported', warning: () => 'Group rotation is not exported.' },
  { id: 'no-mapping', omitsComponent: true, capability: 'Node type with no mapping', mapping: 'Component omitted', status: 'not-exported', warning: (type) => `<${type}> does not have a compiler mapping yet.` },
]

const BY_ID = new Map(MATRIX.map((row) => [row.id, row]))

export function matrixRow(id: string): MatrixRow {
  const row = BY_ID.get(id)
  if (row === undefined) throw new Error(`Unknown compiler matrix row: ${id}`)
  return row
}

export function matrixWarning(id: string, details: string[]): string {
  const row = matrixRow(id)
  if (row.warning === undefined) throw new Error(`Compiler matrix row ${id} has no warning`)
  return row.warning(...details)
}

const STATUS_LABEL: Record<MatrixStatus, string> = {
  supported: 'Supported',
  partial: 'Partial',
  fallback: 'Fallback',
  'not-exported': 'Not exported',
}

export function matrixStatusLabel(status: MatrixStatus): string {
  return STATUS_LABEL[status]
}

/** The markdown table `docs/COMPILER.md` carries between its generated-matrix markers. */
export function renderMatrixTable(): string {
  const lines = ['| Capability | Mapping | Status |', '| --- | --- | --- |']
  for (const row of MATRIX) {
    const note = row.note === undefined ? '' : `; ${row.note}`
    lines.push(`| ${row.capability} | ${row.mapping} | ${STATUS_LABEL[row.status]}${note} |`)
  }
  return lines.join('\n')
}
