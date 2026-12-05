/**
 * React + Tailwind compiler (Phase 10).
 *
 * The compiler is deliberately a pure document transform: one exported component per layer,
 * groups compose child components, and every numeric geometry value becomes a Tailwind arbitrary
 * value or a small inline CSS adjunct. Unsupported appearance is named in the generated header and
 * returned as warnings; nothing is silently guessed.
 *
 * Phase 10.2 emits the image assets a document references, paints SVG gradients inside inline SVG
 * shapes, and compiles a group's vector clipping mask to a clipPath. It never reads asset bytes.
 */

import { outlinePoints } from '../geom/shapeGeometry.ts'
import type {
  Artboard,
  AssetRef,
  Document,
  FillGradient,
  GroupNode,
  ImageNode,
  LayerNode,
  LeafNode,
  PathAnchor,
  PathNode,
  Style,
  TextNode,
} from '../doc/types.ts'
import { isGroup } from '../doc/types.ts'
import { svgGradientMarkup, svgTransformFor } from './svg.ts'

export type CompileOptions = {
  artboardId?: string | null
  /** Asset descriptors from the document; the compiler only needs ids, MIME types, and sizes. */
  assets?: readonly AssetRef[]
}

export type CompiledAsset = {
  assetId: string
  fileName: string
  mimeType: string
}

export type CompileResult = {
  code: string
  components: string[]
  warnings: string[]
  /** Image assets the emitted components reference, deduped and in document order. */
  assets: CompiledAsset[]
  /** Image asset ids that have no descriptor or no exportable MIME type. */
  missingAssets: string[]
}

const ASSET_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
}

const number = (value: number): string => String(Math.round(value * 100) / 100)

function componentBase(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean)
  const joined = words.map((word) => word[0].toUpperCase() + word.slice(1)).join('') || 'Layer'
  return /^\d/.test(joined) ? `Layer${joined}` : joined
}

function quote(value: string): string {
  return JSON.stringify(value)
}

function styleObject(entries: Array<[string, string | number]>): string {
  if (entries.length === 0) return ''
  return ` style={{ ${entries.map(([key, value]) => `${key}: ${typeof value === 'number' ? number(value) : quote(value)}`).join(', ')} }}`
}

function rgba(hex: string, alpha: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex)
  if (match === null) return hex
  const value = parseInt(match[1], 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${Math.round(alpha * 1000) / 1000})`
}

/** The deterministic file name an asset is written under beside the TSX, or null when unsupported. */
export function assetFileName(assetId: string, mimeType: string): string | null {
  const hash = assetId.startsWith('sha256-') ? assetId.slice('sha256-'.length) : assetId
  if (!/^[a-f0-9]{64}$/i.test(hash)) return null
  const extension = ASSET_EXTENSIONS[mimeType]
  return extension === undefined ? null : `${hash.toLowerCase()}.${extension}`
}

function gradientCss(gradient: FillGradient): string {
  const stops = [...gradient.stops]
    .sort((a, b) => a.offset - b.offset)
    .map((stop) => `${stop.color} ${number(stop.offset * 100)}%`)
    .join(', ')
  if (gradient.type === 'radial') {
    return `radial-gradient(circle at ${number(gradient.from.x * 100)}% ${number(gradient.from.y * 100)}%, ${stops})`
  }
  const angle = (Math.atan2(gradient.to.y - gradient.from.y, gradient.to.x - gradient.from.x) * 180) / Math.PI + 90
  return `linear-gradient(${number(angle)}deg, ${stops})`
}

function paint(style: Style, warnings: Set<string>): { fill: string; backgroundImage?: string } {
  if (style.mesh !== undefined || style.freeform !== undefined) {
    warnings.add('Freeform/mesh gradients fall back to the solid fill.')
    return { fill: style.fill }
  }
  if (style.patternId !== undefined) {
    warnings.add('Pattern fills fall back to the solid fill.')
    return { fill: style.fill }
  }
  if (style.brushId !== undefined) {
    warnings.add('Art-brush strokes are not exported.')
  }
  const layer = style.fills?.[0]
  if (layer !== undefined) {
    if (style.fills !== undefined && style.fills.length > 1) warnings.add('Only the first fill layer is exported.')
    if (layer.gradient !== undefined) return { fill: layer.color, backgroundImage: gradientCss(layer.gradient) }
    return { fill: layer.color }
  }
  if (style.gradient !== undefined && style.gradient !== null) {
    return { fill: style.fill, backgroundImage: gradientCss(style.gradient) }
  }
  return { fill: style.fill }
}

type StrokePaint = { color: string; width: number; opacity: number; gradient?: FillGradient }

function strokeOf(style: Style, warnings: Set<string>): StrokePaint | null {
  const layer = style.strokes?.[0]
  if (style.strokes !== undefined && style.strokes.length > 1) warnings.add('Only the first stroke layer is exported.')
  const stroke = layer ?? style.stroke
  if (stroke === null || stroke === undefined || stroke.width <= 0) return null
  if (layer === undefined) return { color: stroke.color, width: stroke.width, opacity: 1 }
  return {
    color: layer.color,
    width: layer.width,
    opacity: layer.opacity,
    ...(layer.gradient === undefined ? {} : { gradient: layer.gradient }),
  }
}

function effectsStyle(style: Style): Array<[string, string]> {
  const entries: Array<[string, string]> = []
  const shadows: string[] = []
  for (const effect of style.effects ?? []) {
    if (effect.type === 'dropShadow') shadows.push(`${number(effect.x)}px ${number(effect.y)}px ${number(effect.blur)}px ${rgba(effect.color, effect.opacity)}`)
    if (effect.type === 'glow') shadows.push(`0 0 ${number(effect.radius)}px ${rgba(effect.color, effect.opacity)}`)
    if (effect.type === 'blur') entries.push(['filter', `blur(${number(effect.radius)}px)`])
  }
  if (shadows.length > 0) entries.push(['boxShadow', shadows.join(', ')])
  return entries
}

function transformStyle(node: LayerNode): Array<[string, string]> {
  const transform = node.transform
  const parts: string[] = []
  if (transform.rotation !== 0) parts.push(`rotate(${number(transform.rotation)}deg)`)
  if (transform.scaleX !== 1 || transform.scaleY !== 1) parts.push(`scale(${number(transform.scaleX)}, ${number(transform.scaleY)})`)
  if (parts.length === 0) return []
  return [['transform', parts.join(' ')], ['transformOrigin', '0 0']]
}

function positionClasses(node: LayerNode): string[] {
  const classes = ['absolute', `left-[${number(node.transform.x)}px]`, `top-[${number(node.transform.y)}px]`]
  return classes
}

function pathData(anchors: PathAnchor[], closed: boolean): string {
  if (anchors.length < 2) return ''
  const parts = [`M ${number(anchors[0].x)} ${number(anchors[0].y)}`]
  const segments = closed ? anchors.length : anchors.length - 1
  for (let index = 0; index < segments; index += 1) {
    const from = anchors[index]
    const to = anchors[(index + 1) % anchors.length]
    parts.push(`C ${number(from.x + from.outX)} ${number(from.y + from.outY)} ${number(to.x + to.inX)} ${number(to.y + to.inY)} ${number(to.x)} ${number(to.y)}`)
  }
  if (closed) parts.push('Z')
  return parts.join(' ')
}

function anchorsPath(node: PathNode): string {
  const first = pathData(node.anchors, node.closed)
  const rest = (node.subpaths ?? []).map((anchors) => pathData(anchors, true)).filter(Boolean)
  return [first, ...rest].filter(Boolean).join(' ')
}

function polygonPoints(node: LeafNode): string | null {
  if (node.type !== 'polygon' && node.type !== 'star' && node.type !== 'arc') return null
  const points = outlinePoints({
    kind: node.type,
    width: node.width,
    height: node.height,
    sides: node.type === 'polygon' ? node.sides : undefined,
    points: node.type === 'star' ? node.points : undefined,
    innerRadius: node.type === 'star' ? node.innerRadius : undefined,
    startAngle: node.type === 'arc' ? node.startAngle : undefined,
    sweepAngle: node.type === 'arc' ? node.sweepAngle : undefined,
    pie: node.type === 'arc' ? node.pie : undefined,
  })
  if (points === null || points.length < 2) return null
  return points.map((point) => `${number(point.x)},${number(point.y)}`).join(' ')
}

function fillAttributes(value: string, opacity: number, rule?: 'nonzero' | 'evenodd'): string {
  if (opacity <= 0 || value === 'none') return ' fill="none"'
  return ` fill="${value}"${opacity < 1 ? ` fillOpacity="${number(opacity)}"` : ''}${rule === 'evenodd' ? ' fillRule="evenodd"' : ''}`
}

function strokeAttributes(stroke: StrokePaint | null): string {
  if (stroke === null) return ''
  return ` stroke="${stroke.color}" strokeWidth="${number(stroke.width)}"${stroke.opacity < 1 ? ` strokeOpacity="${number(stroke.opacity)}"` : ''}`
}

/** SVG paint markup is JSX-safe: React spells the stop attribute `stopColor`. */
function jsxGradientMarkup(gradient: FillGradient, id: string): string {
  return svgGradientMarkup(gradient, id).replaceAll('stop-color=', 'stopColor=')
}

function svgPaint(style: Style, warnings: Set<string>): { fill: string; opacity: number; gradient: FillGradient | null } {
  if (style.brushId !== undefined) warnings.add('Art-brush strokes are not exported.')
  if (style.mesh !== undefined || style.freeform !== undefined) {
    warnings.add('Freeform/mesh gradients fall back to the solid fill.')
    return { fill: style.fill, opacity: style.fillOpacity ?? 1, gradient: null }
  }
  if (style.patternId !== undefined) {
    warnings.add('Pattern fills fall back to the solid fill.')
    return { fill: style.fill, opacity: style.fillOpacity ?? 1, gradient: null }
  }
  const layer = style.fills?.[0]
  if (layer !== undefined) {
    if (style.fills !== undefined && style.fills.length > 1) warnings.add('Only the first fill layer is exported.')
    return { fill: layer.color, opacity: (style.fillOpacity ?? 1) * layer.opacity, gradient: layer.gradient ?? null }
  }
  if (style.gradient !== undefined && style.gradient !== null) {
    return { fill: style.fill, opacity: style.fillOpacity ?? 1, gradient: style.gradient }
  }
  return { fill: style.fill, opacity: style.fillOpacity ?? 1, gradient: null }
}

function svgShape(node: LeafNode, style: Style, warnings: Set<string>, name: string): string | null {
  const defs: string[] = []
  const fillPaint = svgPaint(style, warnings)
  let fillValue = fillPaint.fill
  if (fillPaint.gradient !== null) {
    const id = `paint-${name}`
    defs.push(jsxGradientMarkup(fillPaint.gradient, id))
    fillValue = `url(#${id})`
  }
  const stroke = strokeOf(style, warnings)
  let strokeValue = stroke?.color ?? 'none'
  if (stroke?.gradient !== undefined) {
    const id = `stroke-${name}`
    defs.push(jsxGradientMarkup(stroke.gradient, id))
    strokeValue = `url(#${id})`
  }
  const paintedStroke = stroke === null ? null : { ...stroke, color: strokeValue }
  const defsMarkup = defs.length === 0 ? '' : `<defs>${defs.join('')}</defs>`
  const wrapper = `className="absolute left-[${number(node.transform.x)}px] top-[${number(node.transform.y)}px] h-[${number(node.height)}px] w-[${number(node.width)}px] overflow-visible" viewBox="0 0 ${number(node.width)} ${number(node.height)}"`

  if (node.type === 'line') {
    const points = outlinePoints({ kind: 'line', width: node.width, height: node.height, lineFrom: node.from }) ?? []
    if (points.length < 2) return null
    return `<svg ${wrapper}>${defsMarkup}<line x1="${number(points[0].x)}" y1="${number(points[0].y)}" x2="${number(points[1].x)}" y2="${number(points[1].y)}" fill="none"${strokeAttributes(paintedStroke)} /></svg>`
  }
  if (node.type === 'path') {
    const data = anchorsPath(node)
    if (data === '') return null
    return `<svg ${wrapper}>${defsMarkup}<path d=${quote(data)}${fillAttributes(fillValue, fillPaint.opacity, node.fillRule)}${strokeAttributes(paintedStroke)} /></svg>`
  }
  if (node.type === 'polygon' || node.type === 'star' || node.type === 'arc') {
    const value = polygonPoints(node)
    if (value === null) return null
    const tag = node.type === 'arc' && !node.pie ? 'polyline' : 'polygon'
    const fill = tag === 'polyline' ? fillAttributes('none', 0) : fillAttributes(fillValue, fillPaint.opacity)
    return `<svg ${wrapper}>${defsMarkup}<${tag} points="${value}"${fill}${strokeAttributes(paintedStroke)} /></svg>`
  }
  return null
}

function imageWarnings(node: ImageNode, warnings: Set<string>): void {
  const crop = node.crop
  if (crop.x !== 0 || crop.y !== 0 || crop.width !== 1 || crop.height !== 1) {
    warnings.add(`Image ${node.name} is cropped; the full asset is exported.`)
  }
  if (node.maskAssetId !== null) warnings.add(`Image ${node.name} has a raster mask that is not exported.`)
}

function leafBody(node: LeafNode, warnings: Set<string>, assetFile: string | null, componentName: string): string {
  const style = node.style
  const paintValue = paint(style, warnings)
  const stroke = strokeOf(style, warnings)
  const opacity = style.opacity < 1 ? [['opacity', style.opacity] as [string, number]] : []
  const blend = style.blendMode !== undefined && style.blendMode !== 'normal' ? [['mixBlendMode', style.blendMode] as [string, string]] : []
  const common = [...transformStyle(node), ...opacity, ...blend, ...effectsStyle(style)]

  if (node.type === 'image') {
    imageWarnings(node, warnings)
    if (assetFile === null) {
      return `<div className={${quote([...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, 'bg-[#cccccc]'].join(' '))}} />`
    }
    const classes = [...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, 'object-cover']
    return `<img className={${quote(classes.join(' '))}}${styleObject(common)} src=${quote(`./assets/${assetFile}`)} alt="" />`
  }

  if (node.type === 'rect' || node.type === 'ellipse') {
    const radius = node.type === 'ellipse' ? 'rounded-full' : node.cornerRadius > 0 ? `rounded-[${number(node.cornerRadius)}px]` : ''
    const classes = [...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, radius]
    const styles = [...common]
    if (paintValue.backgroundImage !== undefined) styles.push(['backgroundImage', paintValue.backgroundImage])
    else if ((style.fillOpacity ?? 1) < 1) styles.push(['background', rgba(paintValue.fill, style.fillOpacity ?? 1)])
    else classes.push(`bg-[${paintValue.fill}]`)
    if (stroke !== null) {
      if (stroke.gradient !== undefined) warnings.add('Box stroke gradients fall back to the solid stroke colour.')
      classes.push(`border-[${number(stroke.width)}px]`, `border-[${stroke.color}]`)
      styles.push(['boxSizing', 'border-box'])
    }
    return `<div className={${quote(classes.filter(Boolean).join(' '))}}${styleObject(styles)} />`
  }

  if (node.type === 'text') return textBody(node, common, warnings)

  const svg = svgShape(node, style, warnings, componentName)
  if (svg !== null) {
    const styles = styleObject(common)
    return styles === '' ? svg : svg.replace('<svg ', `<svg${styles} `)
  }

  warnings.add(`<${node.type}> does not have a compiler mapping yet.`)
  return `<div className={${quote([...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, 'bg-[#cccccc]'].join(' '))}} />`
}

function textBody(node: TextNode, common: Array<[string, string | number]>, warnings: Set<string>): string {
  if (node.textPath !== undefined) warnings.add('Text on a path is exported as straight text.')
  if (node.orientation === 'vertical') warnings.add('Vertical text is exported horizontally.')
  if (node.threadNextId !== undefined || node.threadHeadId !== undefined) warnings.add('Threaded text is exported as independent frames.')
  if ((node.style.fills?.[0]?.gradient ?? node.style.gradient) != null) {
    warnings.add('Text gradients fall back to the solid fill.')
  }
  const styles: Array<[string, string | number]> = [
    ...common,
    ['fontSize', node.fontSize],
    ['fontFamily', node.fontFamily],
    ['lineHeight', node.lineHeight],
    ['textAlign', node.align],
    ['color', node.style.fill],
    ['whiteSpace', 'pre'],
  ]
  if (node.textType === 'area') styles.push(['width', node.width])
  const classes = [...positionClasses(node), 'whitespace-pre-wrap']
  return `<p className={${quote(classes.join(' '))}}${styleObject(styles)}>{${quote(node.text)}}</p>`
}

function clipGeometry(child: LeafNode): string | null {
  const transform = svgTransformFor(child)
  const placed = transform === null ? '' : ` transform=${quote(transform)}`
  if (child.type === 'rect') {
    return `<rect width="${number(child.width)}" height="${number(child.height)}"${child.cornerRadius > 0 ? ` rx="${number(child.cornerRadius)}"` : ''}${placed} />`
  }
  if (child.type === 'ellipse') {
    return `<ellipse cx="${number(child.width / 2)}" cy="${number(child.height / 2)}" rx="${number(child.width / 2)}" ry="${number(child.height / 2)}"${placed} />`
  }
  if (child.type === 'path') {
    const data = anchorsPath(child)
    if (data === '') return null
    return `<path d=${quote(data)}${child.fillRule === 'evenodd' ? ' fillRule="evenodd"' : ''}${placed} />`
  }
  if (child.type === 'line') return null
  if (child.type === 'arc' && !child.pie) return null
  const value = polygonPoints(child)
  return value === null ? null : `<polygon points="${value}"${placed} />`
}

function clipMarkup(group: GroupNode, name: string, warnings: Set<string>): { id: string; markup: string } | null {
  if (group.clipChildId === undefined || group.clipChildId === null) return null
  const child = group.children.find((candidate) => candidate.id === group.clipChildId)
  if (child === undefined) return null
  if (isGroup(child)) {
    warnings.add('A group cannot be used as a clipping mask in exported output.')
    return null
  }
  const geometry = clipGeometry(child)
  if (geometry === null) {
    warnings.add(`A ${child.type} cannot be used as a clipping mask in exported output.`)
    return null
  }
  const id = `clip-${name}`
  return {
    id,
    markup: `<svg className="absolute h-0 w-0" aria-hidden="true"><defs><clipPath id="${id}">${geometry}</clipPath></defs></svg>`,
  }
}

function groupBody(group: GroupNode, children: string[], warnings: Set<string>, name: string): string {
  if (group.maskChildId != null) warnings.add('Opacity masks are not exported.')
  if (group.knockout === true) warnings.add('Knockout groups are not exported.')
  if (group.transform.rotation !== 0) warnings.add('Group rotation is not exported.')
  const clip = clipMarkup(group, name, warnings)
  const styles: Array<[string, string | number]> = [
    ...transformStyle(group),
    ...(group.opacity !== undefined && group.opacity < 1 ? [['opacity', group.opacity] as [string, number]] : []),
    ...(group.blendMode !== undefined && group.blendMode !== 'normal' ? [['mixBlendMode', group.blendMode] as [string, string]] : []),
    ...(clip === null ? [] : [['clipPath', `url(#${clip.id})`] as [string, string]]),
  ]
  const className = ['absolute', `left-[${number(group.transform.x)}px]`, `top-[${number(group.transform.y)}px]`].join(' ')
  const inner = [
    ...(clip === null ? [] : [`    ${clip.markup}`]),
    ...children.map((childName) => `    <${childName} />`),
  ].join('\n')
  return `  <div className={${quote(className)}}${styleObject(styles)}>${inner === '' ? '' : `\n${inner}\n  `}</div>`
}

/** Compiles the active artboard into one TSX file. */
export function compileDocument(document: Document, options: CompileOptions = {}): CompileResult {
  const artboard: Artboard | undefined =
    document.artboards.find((candidate) => candidate.id === options.artboardId) ?? document.artboards[0]
  const width = artboard?.width ?? 1200
  const height = artboard?.height ?? 800
  const warnings = new Set<string>()
  const names = new Map<string, string>()
  const used = new Set(['Drawing'])
  const assetById = new Map<string, AssetRef>()
  for (const asset of options.assets ?? []) assetById.set(asset.id, asset)
  const emittedAssets = new Map<string, CompiledAsset>()
  const missingAssets = new Set<string>()

  const collect = (node: LayerNode): void => {
    if (node.hidden) return
    let name = componentBase(node.name)
    let index = 2
    while (used.has(name)) {
      name = `${componentBase(node.name)}${index}`
      index += 1
    }
    used.add(name)
    names.set(node.id, name)
    if (isGroup(node)) {
      for (const child of node.children) {
        if (child.id === node.clipChildId || child.id === node.maskChildId) continue
        collect(child)
      }
    }
  }
  for (const child of document.root.children) collect(child)

  const components: string[] = []

  const emit = (node: LayerNode): string => {
    const name = names.get(node.id)
    if (name === undefined) return ''
    if (isGroup(node)) {
      const childNames: string[] = []
      for (const child of node.children) {
        if (child.id === node.clipChildId || child.id === node.maskChildId) continue
        const childName = emit(child)
        if (childName !== '') childNames.push(childName)
      }
      components.push(`export function ${name}() {\n  return (\n${groupBody(node, childNames, warnings, name)}\n  )\n}`)
      return name
    }
    let assetFile: string | null = null
    if (node.type === 'image') {
      const ref = assetById.get(node.assetId)
      const fileName = ref === undefined ? null : assetFileName(ref.id, ref.mimeType)
      if (ref === undefined || fileName === null) {
        missingAssets.add(node.assetId)
        warnings.add(`Image ${node.name} has no exportable asset descriptor (${node.assetId}).`)
      } else {
        assetFile = fileName
        emittedAssets.set(ref.id, { assetId: ref.id, fileName, mimeType: ref.mimeType })
      }
    }
    components.push(`export function ${name}() {\n  return (\n    ${leafBody(node as LeafNode, warnings, assetFile, name)}\n  )\n}`)
    return name
  }

  const topNames: string[] = []
  for (const child of document.root.children) {
    const name = emit(child)
    if (name !== '') topNames.push(name)
  }

  const rootChildren = topNames.map((name) => `      <${name} />`).join('\n')
  const root = `export function Drawing() {\n  return (\n    <div className="relative h-[${number(height)}px] w-[${number(width)}px] overflow-hidden bg-white">${rootChildren === '' ? '' : `\n${rootChildren}\n    `}</div>\n  )\n}`
  const header = [
    '/**',
    ` * Generated by Vectr from ${quote(document.name.trim() || 'Untitled')}.`,
    ` * ${artboard?.name ?? 'Artboard'} · ${number(width)} × ${number(height)}.`,
    ...(warnings.size === 0 ? [] : [' *', ' * Fidelity warnings:', ...[...warnings].map((warning) => ` * - ${warning}`)]),
    ' */',
  ].join('\n')

  return {
    code: `${header}\n\n${components.join('\n\n')}${components.length > 0 ? '\n\n' : ''}${root}\n`,
    components: ['Drawing', ...components.map((component) => /export function (\w+)/.exec(component)?.[1] ?? '')].filter(Boolean),
    warnings: [...warnings],
    assets: [...emittedAssets.values()],
    missingAssets: [...missingAssets],
  }
}
