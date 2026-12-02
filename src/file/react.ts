/**
 * React + Tailwind compiler, first slice (Phase 10.1).
 *
 * The compiler is deliberately a pure document transform: one exported component per layer, groups
 * compose child components, and every numeric geometry value becomes a Tailwind arbitrary value or
 * a small inline CSS adjunct. Unsupported appearance is named in the generated header and returned
 * as warnings; nothing is silently guessed.
 */

import { outlinePoints } from '../geom/shapeGeometry.ts'
import type {
  Artboard,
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

export type CompileResult = {
  code: string
  components: string[]
  warnings: string[]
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

function strokeOf(style: Style, warnings: Set<string>): { color: string; width: number; opacity: number } | null {
  const layer = style.strokes?.[0]
  if (style.strokes !== undefined && style.strokes.length > 1) warnings.add('Only the first stroke layer is exported.')
  const stroke = layer ?? style.stroke
  if (stroke === null || stroke === undefined || stroke.width <= 0) return null
  const gradient = 'gradient' in stroke ? stroke.gradient : undefined
  if (gradient !== undefined) warnings.add('Stroke gradients fall back to the solid stroke colour.')
  return { color: gradient !== undefined ? gradient.stops[0]?.color ?? style.fill : stroke.color, width: stroke.width, opacity: layer?.opacity ?? 1 }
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

function svgShape(node: LayerNode, style: Style, warnings: Set<string>): string | null {
  if (node.type === 'line') {
    const points = outlinePoints({ kind: 'line', width: node.width, height: node.height, lineFrom: node.from }) ?? []
    if (points.length < 2) return null
    const stroke = strokeOf(style, warnings)
    return `<svg className="absolute left-[${number(node.transform.x)}px] top-[${number(node.transform.y)}px] h-[${number(node.height)}px] w-[${number(node.width)}px] overflow-visible" viewBox="0 0 ${number(node.width)} ${number(node.height)}"><line x1="${number(points[0].x)}" y1="${number(points[0].y)}" x2="${number(points[1].x)}" y2="${number(points[1].y)}" stroke="${stroke?.color ?? style.fill}" strokeWidth="${stroke?.width ?? 1}" /></svg>`
  }
  if (node.type === 'path') {
    const data = anchorsPath(node)
    if (data === '') return null
    if (style.gradient !== undefined && style.gradient !== null) warnings.add('Path gradients fall back to the solid fill.')
    const fill = style.fillOpacity === 0 ? 'none' : style.fill
    const stroke = strokeOf(style, warnings)
    const attrs = [`d=${JSON.stringify(data)}`, `fill="${fill}"`, `fillRule="${node.fillRule}"`]
    if (stroke !== null) attrs.push(`stroke="${stroke.color}"`, `strokeWidth="${stroke.width}"`)
    return `<svg className="absolute left-[${number(node.transform.x)}px] top-[${number(node.transform.y)}px] h-[${number(node.height)}px] w-[${number(node.width)}px] overflow-visible" viewBox="0 0 ${number(node.width)} ${number(node.height)}"><path ${attrs.join(' ')} /></svg>`
  }
  if (node.type === 'polygon' || node.type === 'star' || node.type === 'arc') {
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
    const value = points.map((point) => `${number(point.x)},${number(point.y)}`).join(' ')
    const stroke = strokeOf(style, warnings)
    const tag = node.type === 'arc' && !node.pie ? 'polyline' : 'polygon'
    return `<svg className="absolute left-[${number(node.transform.x)}px] top-[${number(node.transform.y)}px] h-[${number(node.height)}px] w-[${number(node.width)}px] overflow-visible" viewBox="0 0 ${number(node.width)} ${number(node.height)}"><${tag} points="${value}" fill="${style.fill}"${stroke === null ? '' : ` stroke="${stroke.color}" strokeWidth="${stroke.width}"`} /></svg>`
  }
  return null
}

function leafBody(node: LeafNode, warnings: Set<string>): string {
  const style = node.style
  const paintValue = paint(style, warnings)
  const stroke = strokeOf(style, warnings)
  const opacity = style.opacity < 1 ? [['opacity', style.opacity] as [string, number]] : []
  const blend = style.blendMode !== undefined && style.blendMode !== 'normal' ? [['mixBlendMode', style.blendMode] as [string, string]] : []
  const common = [...transformStyle(node), ...opacity, ...blend, ...effectsStyle(style)]

  if (node.type === 'image') {
    const classes = [...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, 'object-cover']
    return `<img className={${quote(classes.join(' '))}}${styleObject(common)} src=${quote(`./assets/${node.assetId}`)} alt="" />`
  }

  if (node.type === 'rect' || node.type === 'ellipse') {
    const radius = node.type === 'ellipse' ? 'rounded-full' : node.cornerRadius > 0 ? `rounded-[${number(node.cornerRadius)}px]` : ''
    const classes = [...positionClasses(node), `h-[${number(node.height)}px]`, `w-[${number(node.width)}px]`, radius]
    const styles = [...common]
    if (paintValue.backgroundImage !== undefined) styles.push(['backgroundImage', paintValue.backgroundImage])
    else if ((style.fillOpacity ?? 1) < 1) styles.push(['background', rgba(paintValue.fill, style.fillOpacity ?? 1)])
    else classes.push(`bg-[${paintValue.fill}]`)
    if (stroke !== null) {
      classes.push(`border-[${number(stroke.width)}px]`, `border-[${stroke.color}]`)
      styles.push(['boxSizing', 'border-box'])
    }
    return `<div className={${quote(classes.filter(Boolean).join(' '))}}${styleObject(styles)} />`
  }

  if (node.type === 'text') return textBody(node, common, warnings)

  const svg = svgShape(node, style, warnings)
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

function groupBody(group: GroupNode, children: string[], warnings: Set<string>): string {
  if (group.clipChildId != null) warnings.add('Clipping masks are not exported.')
  if (group.maskChildId != null) warnings.add('Opacity masks are not exported.')
  if (group.knockout === true) warnings.add('Knockout groups are not exported.')
  if (group.transform.rotation !== 0) warnings.add('Group rotation is not exported.')
  const styles: Array<[string, string | number]> = [
    ...transformStyle(group),
    ...(group.opacity !== undefined && group.opacity < 1 ? [['opacity', group.opacity] as [string, number]] : []),
    ...(group.blendMode !== undefined && group.blendMode !== 'normal' ? [['mixBlendMode', group.blendMode] as [string, string]] : []),
  ]
  const className = ['absolute', `left-[${number(group.transform.x)}px]`, `top-[${number(group.transform.y)}px]`].join(' ')
  const inner = children.map((name) => `    <${name} />`).join('\n')
  return `  <div className={${quote(className)}}${styleObject(styles)}>${inner === '' ? '' : `\n${inner}\n  `}</div>`
}

/** Compiles the active artboard into one TSX file. */
export function compileDocument(document: Document, artboardId?: string | null): CompileResult {
  const artboard: Artboard | undefined =
    document.artboards.find((candidate) => candidate.id === artboardId) ?? document.artboards[0]
  const width = artboard?.width ?? 1200
  const height = artboard?.height ?? 800
  const warnings = new Set<string>()
  const names = new Map<string, string>()
  const used = new Set(['Drawing'])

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
  const referenced = new Set<string>()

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
      referenced.add(name)
      components.push(`export function ${name}() {\n  return (\n${groupBody(node, childNames, warnings)}\n  )\n}`)
      return name
    }
    if (node.type === 'image') {
      imageWarning(node, warnings)
    }
    referenced.add(name)
    components.push(`export function ${name}() {\n  return (\n    ${leafBody(node as LeafNode, warnings)}\n  )\n}`)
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
  }
}

function imageWarning(node: ImageNode, warnings: Set<string>): void {
  warnings.add(`Image ${node.assetId} references ./assets/${node.assetId}; asset bytes are not emitted.`)
}
