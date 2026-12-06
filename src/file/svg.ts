/**
 * SVG export (Phase 8).
 *
 * A pure document-to-SVG mapping for the common vector surface: artboard viewport, groups with
 * opacity/blend, rect/ellipse/line/polygon/star/arc/path geometry, solid fills and strokes, two-stop
 * or multi-stop gradients, and point/area text as one line. Images, patterns, brushes, mesh/freeform
 * fields, effects, masks, and knockout are deliberately reported as fidelity limits rather than
 * guessed at.
 */

import { outlinePoints } from '../geom/shapeGeometry.ts'
import type {
  Artboard,
  Document,
  FillGradient,
  LayerNode,
  PathNode,
  ShapeNode,
  Style,
  TextNode,
} from '../doc/types.ts'
import { isGroup } from '../doc/types.ts'

export type SvgExportOptions = {
  artboardId?: string | null
}

const number = (value: number): string => {
  const rounded = Math.round(value * 100) / 100
  return Number.isFinite(rounded) ? String(rounded) : '0'
}

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const attributes = (entries: Array<[string, string | null]>): string =>
  entries
    .filter(([, value]) => value !== null && value !== '')
    .map(([name, value]) => ` ${name}="${escapeXml(value ?? '')}"`)
    .join('')

/** The SVG transform attribute a node's local transform maps to; shared with the compiler. */
export function svgTransformFor(node: LayerNode): string | null {
  const { x, y, rotation, scaleX, scaleY } = node.transform
  const parts: string[] = []
  if (x !== 0 || y !== 0) parts.push(`translate(${number(x)} ${number(y)})`)
  if (scaleX !== 1 || scaleY !== 1) parts.push(`scale(${number(scaleX)} ${number(scaleY)})`)
  if (rotation !== 0 && !isGroup(node)) {
    const cx = node.width / 2
    const cy = node.height / 2
    parts.push(`translate(${number(cx)} ${number(cy)}) rotate(${number(rotation)}) translate(${number(-cx)} ${number(-cy)})`)
  } else if (rotation !== 0) {
    parts.push(`rotate(${number(rotation)})`)
  }
  return parts.length === 0 ? null : parts.join(' ')
}

export function svgGradientMarkup(gradient: FillGradient, id: string): string {
  const stops = gradient.stops
    .map((stop) => `<stop offset="${number(stop.offset)}" stop-color="${escapeXml(stop.color)}"/>`)
    .join('')
  if (gradient.type === 'radial') {
    const radius = Math.max(0.01, Math.hypot(gradient.to.x - gradient.from.x, gradient.to.y - gradient.from.y))
    return `<radialGradient id="${id}" gradientUnits="objectBoundingBox" cx="${number(gradient.from.x)}" cy="${number(gradient.from.y)}" r="${number(radius)}">${stops}</radialGradient>`
  }
  return `<linearGradient id="${id}" gradientUnits="objectBoundingBox" x1="${number(gradient.from.x)}" y1="${number(gradient.from.y)}" x2="${number(gradient.to.x)}" y2="${number(gradient.to.y)}">${stops}</linearGradient>`
}

type Paint = { fill: string | null; opacity: number }

function fillPaint(style: Style, defs: string[], counter: { value: number }): Paint {
  const layer = style.fills?.[0]
  const gradient = layer?.gradient ?? style.gradient ?? null
  const fillOpacity = (style.fillOpacity ?? 1) * (layer?.opacity ?? 1)
  if (gradient !== null) {
    counter.value += 1
    const id = `gradient-${counter.value}`
    defs.push(svgGradientMarkup(gradient, id))
    return { fill: `url(#${id})`, opacity: fillOpacity }
  }
  return { fill: layer?.color ?? style.fill, opacity: fillOpacity }
}

function strokeAttributes(style: Style): Array<[string, string | null]> {
  const layer = style.strokes?.[0]
  const stroke = layer ?? style.stroke
  if (stroke === null || stroke.width <= 0) return [['stroke', 'none']]
  return [
    ['stroke', layer?.color ?? stroke.color],
    ['stroke-width', number(stroke.width)],
    ['stroke-linecap', stroke.cap ?? 'butt'],
    ['stroke-linejoin', stroke.join ?? 'miter'],
    ['stroke-dasharray', stroke.dash !== undefined && stroke.dash.length > 0 ? stroke.dash.map(number).join(' ') : null],
    ['stroke-opacity', (layer?.opacity ?? 1) < 1 ? number(layer?.opacity ?? 1) : null],
  ]
}

function pathData(anchors: PathNode['anchors'], closed: boolean, subpaths?: PathNode['subpaths']): string {
  if (anchors === null || anchors.length < 2) return ''
  const parts: string[] = [`M ${number(anchors[0].x)} ${number(anchors[0].y)}`]
  const segments = closed ? anchors.length : anchors.length - 1
  for (let index = 0; index < segments; index += 1) {
    const from = anchors[index]
    const to = anchors[(index + 1) % anchors.length]
    parts.push(
      `C ${number(from.x + from.outX)} ${number(from.y + from.outY)} ${number(to.x + to.inX)} ${number(to.y + to.inY)} ${number(to.x)} ${number(to.y)}`,
    )
  }
  if (closed) parts.push('Z')
  for (const contour of subpaths ?? []) {
    if (contour.length < 2) continue
    parts.push(`M ${number(contour[0].x)} ${number(contour[0].y)}`)
    for (let index = 0; index < contour.length; index += 1) {
      const from = contour[index]
      const to = contour[(index + 1) % contour.length]
      parts.push(
        `C ${number(from.x + from.outX)} ${number(from.y + from.outY)} ${number(to.x + to.inX)} ${number(to.y + to.inY)} ${number(to.x)} ${number(to.y)}`,
      )
    }
    parts.push('Z')
  }
  return parts.join(' ')
}

function shapeMarkup(node: ShapeNode, style: Style, defs: string[], counter: { value: number }): string {
  const transform = svgTransformFor(node)
  const fill = fillPaint(style, defs, counter)
  const common: Array<[string, string | null]> = [
    ['transform', transform],
    ['fill', fill.fill],
    ['fill-opacity', fill.opacity < 1 ? number(fill.opacity) : null],
    ['fill-rule', node.type === 'path' && node.fillRule === 'evenodd' ? 'evenodd' : null],
    ...strokeAttributes(style),
    ['opacity', style.opacity < 1 ? number(style.opacity) : null],
    ['style', style.blendMode !== null && style.blendMode !== undefined && style.blendMode !== 'normal' ? `mix-blend-mode:${style.blendMode}` : null],
  ]
  if (node.type === 'rect') {
    return `<rect${attributes([...common, ['width', number(node.width)], ['height', number(node.height)], ['rx', node.cornerRadius > 0 ? number(node.cornerRadius) : null]])}/>`
  }
  if (node.type === 'ellipse') {
    return `<ellipse${attributes([...common, ['cx', number(node.width / 2)], ['cy', number(node.height / 2)], ['rx', number(node.width / 2)], ['ry', number(node.height / 2)]])}/>`
  }
  if (node.type === 'path') {
    const data = pathData(node.anchors, node.closed, node.subpaths)
    return data === '' ? '' : `<path${attributes([...common, ['d', data]])}/>`
  }
  if (node.type === 'line') {
    const points = outlinePoints({ kind: 'line', width: node.width, height: node.height, lineFrom: node.from }) ?? []
    if (points.length < 2) return ''
    return `<line${attributes([...common, ['fill', 'none'], ['x1', number(points[0].x)], ['y1', number(points[0].y)], ['x2', number(points[1].x)], ['y2', number(points[1].y)]])}/>`
  }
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
  if (points === null || points.length < 2) return ''
  const pointText = points.map((point) => `${number(point.x)},${number(point.y)}`).join(' ')
  if (node.type === 'arc' && !node.pie) {
    return `<polyline${attributes([...common, ['fill', 'none'], ['points', pointText]])}/>`
  }
  return `<polygon${attributes([...common, ['points', pointText]])}/>`
}

function textMarkup(node: TextNode, style: Style): string {
  const anchor = node.align === 'center' ? 'middle' : node.align === 'right' ? 'end' : 'start'
  const x = node.align === 'center' ? node.width / 2 : node.align === 'right' ? node.width : 0
  const transform = svgTransformFor(node)
  return `<text${attributes([
    ['transform', transform],
    ['x', number(x)],
    ['y', number(node.fontSize)],
    ['font-family', node.fontFamily],
    ['font-size', number(node.fontSize)],
    ['text-anchor', anchor],
    ['fill', style.fill],
    ['opacity', style.opacity < 1 ? number(style.opacity) : null],
  ])}>${escapeXml(node.text)}</text>`
}

function nodeMarkup(node: LayerNode, defs: string[], counter: { value: number }, depth: number): string {
  if (node.hidden) return ''
  if (node.type === 'group') {
    const skip = new Set([node.clipChildId ?? null, node.maskChildId ?? null].filter((id): id is string => id !== null))
    const children = node.children
      .filter((child) => !skip.has(child.id))
      .map((child) => nodeMarkup(child, defs, counter, depth + 1))
      .join('')
    const transform = svgTransformFor(node)
    return `<g${attributes([
      ['transform', transform],
      ['opacity', (node.opacity ?? 1) < 1 ? number(node.opacity ?? 1) : null],
      ['style', node.blendMode !== undefined && node.blendMode !== 'normal' ? `mix-blend-mode:${node.blendMode}` : null],
    ])}>${children}</g>`
  }
  if (node.type === 'image') return `<!-- image ${escapeXml(node.name)} omitted by SVG export -->`
  if (node.type === 'text') return textMarkup(node, node.style)
  return shapeMarkup(node, node.style, defs, counter)
}

/** Exports one artboard as a standalone SVG document. */
export function documentToSvg(document: Document, options: SvgExportOptions = {}): string {
  const artboard: Artboard =
    document.artboards.find((candidate) => candidate.id === options.artboardId) ?? document.artboards[0]
  const width = artboard?.width ?? 1200
  const height = artboard?.height ?? 800
  const x = artboard?.x ?? 0
  const y = artboard?.y ?? 0
  const defs: string[] = []
  const counter = { value: 0 }
  const body = document.root.children
    .map((child) => nodeMarkup(child, defs, counter, 0))
    .join('')
  const content = x === 0 && y === 0 ? body : `<g transform="translate(${number(-x)} ${number(-y)})">${body}</g>`
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${number(width)}" height="${number(height)}" viewBox="0 0 ${number(width)} ${number(height)}">`,
    defs.length > 0 ? `<defs>${defs.join('')}</defs>` : '',
    content,
    '</svg>',
  ]
    .filter(Boolean)
    .join('\n')
}
