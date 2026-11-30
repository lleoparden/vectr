/**
 * SVG import (Phase 8).
 *
 * A strict subset importer: the common vector surface is converted to editable document nodes;
 * anything the model cannot represent is returned as a warning and the caller refuses the import
 * rather than silently dropping artwork. The XML reader is deliberately small and testable in Node,
 * which has no DOMParser.
 */

import { createDocument, createEllipse, createGroup, createPath, createRect, createText } from '../doc/document.ts'
import { normalizeHex } from '../geom/color.ts'
import type { Document, FillGradient, GroupNode, LayerNode, PathAnchor, Style, Transform } from '../doc/types.ts'

export type SvgImportResult =
  | { ok: true; document: Document; warnings: string[] }
  | { ok: false; code: string; message: string }

type XmlNode = {
  tag: string
  attrs: Record<string, string>
  children: XmlNode[]
  text: string
}

const num = (value: string | undefined, fallback = 0): number => {
  if (value === undefined) return fallback
  const parsed = Number.parseFloat(value.replace(/px$/i, ''))
  return Number.isFinite(parsed) ? parsed : fallback
}

function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const pattern = /([:\w-]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let match = pattern.exec(source)
  while (match !== null) {
    attrs[match[1]] = match[3] ?? match[4] ?? ''
    match = pattern.exec(source)
  }
  return attrs
}

function parseXml(source: string): { ok: true; root: XmlNode } | { ok: false; message: string } {
  const tokens = source.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<\/?[^>]+>|[^<]+/g) ?? []
  const stack: XmlNode[] = []
  let root: XmlNode | null = null
  for (const token of tokens) {
    if (token.startsWith('<!--') || token.startsWith('<?') || token.startsWith('<!DOCTYPE')) continue
    if (token.startsWith('</')) {
      const tag = token.slice(2, -1).trim()
      const current = stack.pop()
      if (current === undefined || current.tag !== tag) return { ok: false, message: `Mismatched </${tag}>.` }
      continue
    }
    if (token.startsWith('<')) {
      const selfClosing = token.endsWith('/>')
      const body = token.slice(1, selfClosing ? -2 : -1).trim()
      const space = body.search(/\s/)
      const tag = (space === -1 ? body : body.slice(0, space)).trim()
      if (tag === '') return { ok: false, message: 'An empty tag name.' }
      const node: XmlNode = { tag, attrs: parseAttributes(space === -1 ? '' : body.slice(space)), children: [], text: '' }
      const parent = stack[stack.length - 1]
      if (parent === undefined) {
        if (root !== null) return { ok: false, message: 'The SVG has more than one root.' }
        root = node
      } else {
        parent.children.push(node)
      }
      if (!selfClosing) {
        if (stack.length >= 512) return { ok: false, message: 'The SVG is nested too deeply.' }
        stack.push(node)
      }
      continue
    }
    const text = token.trim()
    if (text !== '') {
      const current = stack[stack.length - 1]
      if (current !== undefined) current.text += text
    }
  }
  if (root === null) return { ok: false, message: 'No SVG root element.' }
  if (stack.length > 0) return { ok: false, message: `Unclosed <${stack[stack.length - 1].tag}>.` }
  return { ok: true, root }
}

type Css = Record<string, string>

function cssFor(node: XmlNode, inherited: Css): Css {
  const css: Css = { ...inherited }
  const presentation = [
    'fill',
    'stroke',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
    'stroke-dasharray',
    'opacity',
    'fill-opacity',
    'stroke-opacity',
    'font-size',
    'font-family',
    'text-anchor',
  ]
  for (const name of presentation) {
    if (node.attrs[name] !== undefined) css[name] = node.attrs[name]
  }
  for (const declaration of (node.attrs.style ?? '').split(';')) {
    const [rawName, rawValue] = declaration.split(':')
    if (rawName === undefined || rawValue === undefined) continue
    const name = rawName.trim()
    const value = rawValue.trim()
    if (name !== '') css[name] = value
  }
  return css
}

function paintColor(value: string | undefined, warnings: string[], label: string): string | null {
  if (value === undefined || value === 'none') return null
  const normalized = normalizeHex(value)
  if (normalized === null) {
    warnings.push(`${label} colour ${value} is not a hex colour.`)
    return null
  }
  return normalized
}

function transformFor(node: XmlNode, parent: Transform, warnings: string[]): Transform {
  const next: Transform = { ...parent }
  const source = node.attrs.transform
  if (source === undefined) return next
  const pattern = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g
  let match = pattern.exec(source)
  while (match !== null) {
    const values = match[2].split(/[\s,]+/).filter(Boolean).map(Number)
    if (match[1] === 'translate') {
      next.x += (values[0] ?? 0) * next.scaleX
      next.y += (values[1] ?? 0) * next.scaleY
    } else if (match[1] === 'scale') {
      next.scaleX *= values[0] ?? 1
      next.scaleY *= values[1] ?? values[0] ?? 1
    } else if (match[1] === 'rotate') {
      if (values.length > 1) warnings.push('A rotate around a centre is not supported.')
      next.rotation += values[0] ?? 0
    } else {
      warnings.push(`${match[1]}() transforms are not supported.`)
    }
    match = pattern.exec(source)
  }
  return next
}

function place(node: LayerNode, x: number, y: number, transform: Transform): void {
  node.transform = {
    x: transform.x + x * transform.scaleX,
    y: transform.y + y * transform.scaleY,
    rotation: transform.rotation,
    scaleX: transform.scaleX,
    scaleY: transform.scaleY,
  }
}

function styleFor(css: Css, warnings: string[], gradients: Map<string, FillGradient>): Style {
  const fillValue = css.fill ?? '#000000'
  const strokeValue = css.stroke ?? 'none'
  const gradientMatch = /^url\(#([^)]+)\)$/.exec(fillValue)
  const fillColor = gradientMatch === null ? paintColor(fillValue, warnings, 'Fill') : '#000000'
  const strokeColor = paintColor(strokeValue, warnings, 'Stroke')
  const fillOpacityRaw = css['fill-opacity'] === undefined ? 1 : Number(css['fill-opacity'])
  const opacityRaw = css.opacity === undefined ? 1 : Number(css.opacity)
  const fillOpacity = (Number.isFinite(fillOpacityRaw) ? fillOpacityRaw : 1) * (fillValue === 'none' ? 0 : 1)
  const style: Style = {
    fill: fillColor ?? '#000000',
    stroke: strokeColor === null ? null : {
      color: strokeColor,
      width: num(css['stroke-width'], 1),
      ...(css['stroke-linecap'] === 'round' || css['stroke-linecap'] === 'square' ? { cap: css['stroke-linecap'] } : {}),
      ...(css['stroke-linejoin'] === 'round' || css['stroke-linejoin'] === 'bevel' ? { join: css['stroke-linejoin'] } : {}),
      ...(css['stroke-dasharray'] !== undefined && css['stroke-dasharray'] !== 'none'
        ? { dash: css['stroke-dasharray'].split(/[\s,]+/).map(Number).filter((value) => Number.isFinite(value) && value > 0) }
        : {}),
    },
    opacity: Number.isFinite(opacityRaw) ? Math.max(0, Math.min(1, opacityRaw)) : 1,
    ...(fillOpacity < 1 ? { fillOpacity } : {}),
  }
  if (gradientMatch !== null) {
    const gradient = gradients.get(gradientMatch[1])
    if (gradient === undefined) warnings.push(`Gradient #${gradientMatch[1]} is missing.`)
    else style.gradient = gradient
  }
  return style
}

function parseGradient(node: XmlNode, warnings: string[]): FillGradient | null {
  const units = node.attrs.gradientUnits ?? 'objectBoundingBox'
  if (units !== 'objectBoundingBox') {
    warnings.push('A userSpaceOnUse gradient is not supported.')
    return null
  }
  const stops: Array<{ offset: number; color: string }> = []
  for (const child of node.children) {
    if (child.tag !== 'stop') continue
    const offsetRaw = child.attrs.offset ?? '0'
    const offset = offsetRaw.endsWith('%') ? Number.parseFloat(offsetRaw) / 100 : Number.parseFloat(offsetRaw)
    const color = paintColor(child.attrs['stop-color'], warnings, 'Gradient stop')
    if (color === null) continue
    stops.push({ offset: Number.isFinite(offset) ? Math.max(0, Math.min(1, offset)) : 0, color })
  }
  if (stops.length < 2) {
    warnings.push('A gradient with fewer than two stops is not supported.')
    return null
  }
  if (node.tag === 'radialGradient') {
    return {
      type: 'radial',
      stops,
      from: { x: num(node.attrs.cx, 0.5), y: num(node.attrs.cy, 0.5) },
      to: { x: num(node.attrs.cx, 0.5) + num(node.attrs.r, 0.5), y: num(node.attrs.cy, 0.5) },
    }
  }
  return {
    type: 'linear',
    stops,
    from: { x: num(node.attrs.x1, 0), y: num(node.attrs.y1, 0) },
    to: { x: num(node.attrs.x2, 1), y: num(node.attrs.y2, 0) },
  }
}

type Contour = { anchors: PathAnchor[]; closed: boolean }

function parsePathData(data: string, warnings: string[]): Contour[] {
  const tokens = data.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) ?? []
  const contours: Contour[] = []
  let anchors: PathAnchor[] = []
  let closed = false
  let index = 0
  let command = ''
  let current = { x: 0, y: 0 }
  let previousControl: { x: number; y: number } | null = null
  let start = { x: 0, y: 0 }
  const read = (): number => Number(tokens[index++] ?? 0)
  const flush = () => {
    if (anchors.length > 1) contours.push({ anchors, closed })
    anchors = []
    closed = false
  }
  while (index < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[index])) command = tokens[index++]
    const relative = command === command.toLowerCase()
    const base = relative ? current : { x: 0, y: 0 }
    switch (command.toUpperCase()) {
      case 'M': {
        flush()
        current = { x: base.x + read(), y: base.y + read() }
        start = { ...current }
        anchors.push({ ...current, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
        command = relative ? 'l' : 'L'
        previousControl = null
        break
      }
      case 'L': {
        current = { x: base.x + read(), y: base.y + read() }
        anchors.push({ ...current, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
        previousControl = null
        break
      }
      case 'H': {
        current = { x: base.x + read(), y: current.y }
        anchors.push({ ...current, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
        previousControl = null
        break
      }
      case 'V': {
        current = { x: current.x, y: base.y + read() }
        anchors.push({ ...current, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
        previousControl = null
        break
      }
      case 'C': {
        const c1 = { x: base.x + read(), y: base.y + read() }
        const c2 = { x: base.x + read(), y: base.y + read() }
        const end = { x: base.x + read(), y: base.y + read() }
        const last = anchors[anchors.length - 1]
        if (last !== undefined) {
          last.outX = c1.x - last.x
          last.outY = c1.y - last.y
        }
        anchors.push({ ...end, inX: c2.x - end.x, inY: c2.y - end.y, outX: 0, outY: 0, smooth: false })
        current = end
        previousControl = c2
        break
      }
      case 'S': {
        const c2 = { x: base.x + read(), y: base.y + read() }
        const end = { x: base.x + read(), y: base.y + read() }
        const last = anchors[anchors.length - 1]
        const reflected = previousControl === null ? current : { x: 2 * current.x - previousControl.x, y: 2 * current.y - previousControl.y }
        if (last !== undefined) {
          last.outX = reflected.x - last.x
          last.outY = reflected.y - last.y
        }
        anchors.push({ ...end, inX: c2.x - end.x, inY: c2.y - end.y, outX: 0, outY: 0, smooth: false })
        current = end
        previousControl = c2
        break
      }
      case 'Q': {
        const q = { x: base.x + read(), y: base.y + read() }
        const end = { x: base.x + read(), y: base.y + read() }
        const c1 = { x: current.x + (2 / 3) * (q.x - current.x), y: current.y + (2 / 3) * (q.y - current.y) }
        const c2 = { x: end.x + (2 / 3) * (q.x - end.x), y: end.y + (2 / 3) * (q.y - end.y) }
        const last = anchors[anchors.length - 1]
        if (last !== undefined) {
          last.outX = c1.x - last.x
          last.outY = c1.y - last.y
        }
        anchors.push({ ...end, inX: c2.x - end.x, inY: c2.y - end.y, outX: 0, outY: 0, smooth: false })
        current = end
        previousControl = q
        break
      }
      case 'T': {
        const end = { x: base.x + read(), y: base.y + read() }
        const q: { x: number; y: number } = previousControl === null ? current : { x: 2 * current.x - previousControl.x, y: 2 * current.y - previousControl.y }
        const c1 = { x: current.x + (2 / 3) * (q.x - current.x), y: current.y + (2 / 3) * (q.y - current.y) }
        const c2 = { x: end.x + (2 / 3) * (q.x - end.x), y: end.y + (2 / 3) * (q.y - end.y) }
        const last = anchors[anchors.length - 1]
        if (last !== undefined) {
          last.outX = c1.x - last.x
          last.outY = c1.y - last.y
        }
        anchors.push({ ...end, inX: c2.x - end.x, inY: c2.y - end.y, outX: 0, outY: 0, smooth: false })
        current = end
        previousControl = q
        break
      }
      case 'Z': {
        closed = true
        current = { ...start }
        previousControl = null
        break
      }
      case 'A': {
        warnings.push('SVG arc path commands are not supported.')
        // Consume the seven arc parameters and land on the endpoint so the rest can import.
        read(); read(); read(); read(); read()
        const end = { x: base.x + read(), y: base.y + read() }
        current = end
        anchors.push({ ...end, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
        previousControl = null
        break
      }
      default:
        warnings.push(`SVG path command ${command} is not supported.`)
        index += 1
    }
  }
  flush()
  return contours
}

function elementName(node: XmlNode, fallback: string): string {
  return node.attrs.id ?? node.attrs['data-name'] ?? fallback
}

/** Converts SVG text into a document, or returns a refusal with the reason. */
export function svgToDocument(svgText: string, documentName = 'Imported SVG'): SvgImportResult {
  try {
    return parseSvgDocument(svgText, documentName)
  } catch (cause) {
    return {
      ok: false,
      code: 'invalid-svg',
      message: cause instanceof Error ? cause.message : 'The SVG could not be read.',
    }
  }
}

function parseSvgDocument(svgText: string, documentName: string): SvgImportResult {
  const parsed = parseXml(svgText)
  if (!parsed.ok) return { ok: false, code: 'invalid-svg', message: parsed.message }
  if (parsed.root.tag !== 'svg') return { ok: false, code: 'invalid-svg', message: 'The root element is not <svg>.' }
  const warnings: string[] = []
  const gradients = new Map<string, FillGradient>()
  const collectGradients = (node: XmlNode) => {
    if (node.tag === 'linearGradient' || node.tag === 'radialGradient') {
      const id = node.attrs.id
      if (id !== undefined) {
        const gradient = parseGradient(node, warnings)
        if (gradient !== null) gradients.set(id, gradient)
      }
      return
    }
    for (const child of node.children) collectGradients(child)
  }
  collectGradients(parsed.root)

  const viewBox = (parsed.root.attrs.viewBox ?? '').split(/[\s,]+/).map(Number)
  const width = Number.isFinite(viewBox[2]) && viewBox[2] > 0 ? viewBox[2] : num(parsed.root.attrs.width, 1200)
  const height = Number.isFinite(viewBox[3]) && viewBox[3] > 0 ? viewBox[3] : num(parsed.root.attrs.height, 800)
  const originX = Number.isFinite(viewBox[0]) ? viewBox[0] : 0
  const originY = Number.isFinite(viewBox[1]) ? viewBox[1] : 0
  const base = createDocument(documentName)
  const document: Document = {
    ...base,
    artboards: [{ id: 'artboard-0', name: 'Artboard 1', width, height }],
  }
  let root: GroupNode = document.root
  let count = 0
  const nextName = (tag: string) => `${tag} ${++count}`

  const walk = (node: XmlNode, parent: GroupNode, parentTransform: Transform, inherited: Css): void => {
    if (node.tag === 'defs' || node.tag === 'title' || node.tag === 'desc' || node.tag === 'metadata') return
    const css = cssFor(node, inherited)
    const transform = transformFor(node, parentTransform, warnings)
    if (node.tag === 'g' || node.tag === 'svg') {
      const group = createGroup(elementName(node, nextName('Group')))
      group.transform = transform
      const groupOpacity = css.opacity === undefined ? 1 : Number(css.opacity)
      if (Number.isFinite(groupOpacity) && groupOpacity < 1) group.opacity = Math.max(0, groupOpacity)
      parent.children.push(group)
      for (const child of node.children) walk(child, group, transform, css)
      return
    }
    const style = styleFor(css, warnings, gradients)
    let shape: (LayerNode & { style: Style }) | null = null
    if (node.tag === 'rect') {
      const created = createRect(elementName(node, nextName('Rectangle')), 0, 0, Math.max(1, num(node.attrs.width, 1)), Math.max(1, num(node.attrs.height, 1)), style.fill, num(node.attrs.rx)) as LayerNode & { style: Style }
      shape = created
      place(created, num(node.attrs.x), num(node.attrs.y), transform)
    } else if (node.tag === 'ellipse' || node.tag === 'circle') {
      const rx = node.tag === 'circle' ? num(node.attrs.r, 1) : Math.max(1, num(node.attrs.rx, 1))
      const ry = node.tag === 'circle' ? num(node.attrs.r, 1) : Math.max(1, num(node.attrs.ry, 1))
      const created = createEllipse(elementName(node, nextName('Ellipse')), 0, 0, rx * 2, ry * 2, style.fill) as LayerNode & { style: Style }
      shape = created
      place(created, num(node.attrs.cx) - rx, num(node.attrs.cy) - ry, transform)
    } else if (node.tag === 'line') {
      const anchors: PathAnchor[] = [
        { x: num(node.attrs.x1), y: num(node.attrs.y1), inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
        { x: num(node.attrs.x2), y: num(node.attrs.y2), inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
      ]
      const path = createPath(elementName(node, nextName('Line')), 0, 0, anchors, { fill: style.fill })
      path.transform = transform
      shape = path
    } else if (node.tag === 'polygon' || node.tag === 'polyline') {
      const values = (node.attrs.points ?? '').split(/[\s,]+/).map(Number).filter((value) => Number.isFinite(value))
      const anchors: PathAnchor[] = []
      for (let index = 0; index + 1 < values.length; index += 2) {
        anchors.push({ x: values[index], y: values[index + 1], inX: 0, inY: 0, outX: 0, outY: 0, smooth: false })
      }
      if (anchors.length >= 2) {
        const path = createPath(elementName(node, nextName('Path')), 0, 0, anchors, { closed: node.tag === 'polygon', fill: style.fill })
        path.transform = transform
        shape = path
      }
    } else if (node.tag === 'path') {
      const contours = parsePathData(node.attrs.d ?? '', warnings)
      if (contours.length > 0) {
        const first = contours[0]
        const path = createPath(elementName(node, nextName('Path')), 0, 0, first.anchors, {
          closed: first.closed,
          fill: style.fill,
          subpaths: contours.slice(1).map((contour) => contour.anchors),
        })
        path.transform = transform
        shape = path
      }
    } else if (node.tag === 'text') {
      const fontSize = num(css['font-size'], 16)
      const anchor = css['text-anchor'] === 'middle' ? 'center' : css['text-anchor'] === 'end' ? 'right' : 'left'
      const text = createText(elementName(node, nextName('Text')), 0, 0, node.text, {
        fontSize,
        fontFamily: css['font-family'] ?? 'Inter',
        align: anchor,
        fill: style.fill,
      })
      place(text, num(node.attrs.x), num(node.attrs.y) - fontSize, transform)
      text.style.opacity = style.opacity
      if (style.fillOpacity !== undefined) text.style.fillOpacity = style.fillOpacity
      shape = text
    } else {
      warnings.push(`<${node.tag}> is not supported.`)
      return
    }
    if (shape !== null) {
      shape.style = style
      parent.children.push(shape)
    }
  }

  for (const child of parsed.root.children) walk(child, root, { x: -originX, y: -originY, rotation: 0, scaleX: 1, scaleY: 1 }, {})
  return { ok: true, document, warnings }
}
