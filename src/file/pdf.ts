/**
 * PDF export (Phase 8.3).
 *
 * A one-page vector PDF writer for the supported surface: groups/transforms, primitive and path
 * geometry, solid fills and strokes, and text in Helvetica. Gradients, patterns, brushes,
 * freeform/mesh fields, images, effects, and masks fall back to the solid fill/stroke or are
 * omitted; the release notes list the limits.
 */

import { outlinePoints } from '../geom/shapeGeometry.ts'
import type { Artboard, Document, LayerNode, ShapeNode, Style, TextNode } from '../doc/types.ts'
import { isGroup } from '../doc/types.ts'

const num = (value: number): string => {
  const rounded = Math.round(value * 1000) / 1000
  return Number.isFinite(rounded) ? String(rounded) : '0'
}

export type PdfExportOptions = {
  /** Bleed in millimetres, 0..20. */
  bleedMm?: number
  cropMarks?: boolean
  /** Crosshair registration marks in the bleed margin. */
  registrationMarks?: boolean
  /** Eight-swatch process/spot bar in the bleed margin. */
  colourBars?: boolean
  /** Native document JSON embedded as PDF comments for Vectr's AI round trip. */
  nativeManifest?: string
}

const MM_TO_POINTS = 72 / 25.4

const escapeText = (value: string): string =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '?')

function rgb(hex: string): [number, number, number] {
  const normalized = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#000000'
  return [
    Number.parseInt(normalized.slice(1, 3), 16) / 255,
    Number.parseInt(normalized.slice(3, 5), 16) / 255,
    Number.parseInt(normalized.slice(5, 7), 16) / 255,
  ]
}

type Matrix = { a: number; b: number; c: number; d: number; e: number; f: number }

function matrixFor(node: LayerNode): Matrix {
  const t = node.transform
  const radians = (t.rotation * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const a = cos * t.scaleX
  const b = sin * t.scaleX
  const c = -sin * t.scaleY
  const d = cos * t.scaleY
  const cx = isGroup(node) ? 0 : node.width / 2
  const cy = isGroup(node) ? 0 : node.height / 2
  return {
    a,
    b,
    c,
    d,
    e: t.x + cx - (a * cx + c * cy),
    f: t.y + cy - (b * cx + d * cy),
  }
}

const matrix = (m: Matrix): string => `${num(m.a)} ${num(m.b)} ${num(m.c)} ${num(m.d)} ${num(m.e)} ${num(m.f)} cm`

type GState = { alpha: number; blend: string | null }

class PdfWriter {
  private readonly ops: string[] = []
  private readonly gstates = new Map<string, GState>()
  private readonly artboard: Artboard
  private readonly bleed: number
  private readonly cropMarks: boolean
  private readonly registrationMarks: boolean
  private readonly colourBars: boolean
  private readonly nativeManifest: string | null
  private nextGState = 6

  constructor(
    artboard: Artboard,
    bleed = 0,
    cropMarks = false,
    nativeManifest: string | null = null,
    registrationMarks = false,
    colourBars = false,
  ) {
    this.artboard = artboard
    this.bleed = bleed
    this.cropMarks = cropMarks
    this.nativeManifest = nativeManifest
    this.registrationMarks = registrationMarks
    this.colourBars = colourBars
  }

  content(): string {
    const pageHeight = this.artboard.height + this.bleed * 2
    const ops = [
      'q',
      `1 0 0 -1 0 ${num(pageHeight)} cm`,
      `1 0 0 1 ${num(this.bleed - (this.artboard.x ?? 0))} ${num(this.bleed - (this.artboard.y ?? 0))} cm`,
      ...this.ops,
      'Q',
    ]
    if (this.nativeManifest !== null) {
      // PDF comments are ignored by renderers; Vectr's AI round trip reads them back.
      ops.push('%VECTR-AI-BEGIN')
      for (let index = 0; index < this.nativeManifest.length; index += 100) {
        ops.push(`%${this.nativeManifest.slice(index, index + 100)}`)
      }
      ops.push('%VECTR-AI-END')
    }
    return ops.join('\n')
  }

  /** Printer marks live in a second page stream, so PDF import never reads them as artwork. */
  marks(): string {
    const ops: string[] = []
    if (this.cropMarks) {
      const left = this.bleed
      const bottom = this.bleed
      const right = this.bleed + this.artboard.width
      const top = this.bleed + this.artboard.height
      const offset = 4
      const length = 12
      ops.push(
        `0 0 0 RG`,
        `0.5 w`,
        `${num(left - offset - length)} ${num(bottom)} m ${num(left - offset)} ${num(bottom)} l S`,
        `${num(left)} ${num(bottom - offset - length)} m ${num(left)} ${num(bottom - offset)} l S`,
        `${num(right + offset)} ${num(bottom)} m ${num(right + offset + length)} ${num(bottom)} l S`,
        `${num(right)} ${num(bottom - offset - length)} m ${num(right)} ${num(bottom - offset)} l S`,
        `${num(left - offset - length)} ${num(top)} m ${num(left - offset)} ${num(top)} l S`,
        `${num(left)} ${num(top + offset)} m ${num(left)} ${num(top + offset + length)} l S`,
        `${num(right + offset)} ${num(top)} m ${num(right + offset + length)} ${num(top)} l S`,
        `${num(right)} ${num(top + offset)} m ${num(right)} ${num(top + offset + length)} l S`,
      )
    }
    if (this.registrationMarks && this.bleed > 0) {
      const offset = 12
      const arm = 6
      const points = [
        [this.bleed - offset, this.bleed - offset],
        [this.bleed + this.artboard.width + offset, this.bleed - offset],
        [this.bleed - offset, this.bleed + this.artboard.height + offset],
        [this.bleed + this.artboard.width + offset, this.bleed + this.artboard.height + offset],
      ]
      ops.push('0 0 0 RG', '0.5 w')
      for (const [x, y] of points) {
        ops.push(
          `${num(x - arm)} ${num(y)} m ${num(x + arm)} ${num(y)} l S`,
          `${num(x)} ${num(y - arm)} m ${num(x)} ${num(y + arm)} l S`,
        )
      }
    }
    if (this.colourBars && this.bleed >= 6) {
      const size = Math.min(10, this.bleed - 4)
      const swatches = ['#00AEEF', '#EC008C', '#FFF200', '#1B1B1F', '#ED1C24', '#00A651', '#0054A6', '#000000']
      let x = this.bleed + 4
      const y = 4
      for (const colour of swatches) {
        const red = parseInt(colour.slice(1, 3), 16) / 255
        const green = parseInt(colour.slice(3, 5), 16) / 255
        const blue = parseInt(colour.slice(5, 7), 16) / 255
        ops.push(`${num(red)} ${num(green)} ${num(blue)} rg ${num(x)} ${num(y)} ${num(size)} ${num(size)} re f`)
        x += size + 2
      }
      ops.push('0 0 0 RG', '0.25 w', `${num(this.bleed + 4)} ${num(y)} ${num(x - this.bleed - 4)} ${num(size)} re S`)
    }
    return ops.join('\n')
  }

  states(): Map<string, GState> {
    return this.gstates
  }

  private gstateId(alpha: number, blend: string | null): string {
    const rounded = Math.round(alpha * 1000) / 1000
    const key = `${rounded}:${blend ?? ''}`
    if (!this.gstates.has(key)) {
      this.gstates.set(key, { alpha: rounded, blend })
      this.nextGState += 1
    }
    let index = 6
    for (const existing of this.gstates.keys()) {
      if (existing === key) break
      index += 1
    }
    return `GS${index}`
  }

  private applyState(style: Style, opacity: number): void {
    const alpha = Math.max(0, Math.min(1, opacity * (style.fillOpacity ?? 1)))
    if (alpha < 1 || style.blendMode !== undefined && style.blendMode !== null && style.blendMode !== 'normal') {
      this.ops.push(`/${this.gstateId(alpha, style.blendMode ?? null)} gs`)
    }
  }

  private shapeStyle(style: Style): { fill: string | null; stroke: string | null; width: number } {
    const fillLayer = style.fills?.[0]
    const strokeLayer = style.strokes?.[0]
    const stroke = strokeLayer ?? style.stroke
    const fillColor = fillLayer?.color ?? style.fill
    const fillAlpha = (style.fillOpacity ?? 1) * (fillLayer?.opacity ?? 1)
    return {
      fill: fillAlpha > 0 ? fillColor : null,
      stroke: stroke === null || stroke.width <= 0 ? null : (strokeLayer?.color ?? stroke.color),
      width: stroke?.width ?? 0,
    }
  }

  draw(node: LayerNode, opacity: number): void {
    if (node.hidden) return
    const m = matrixFor(node)
    if (isGroup(node)) {
      this.ops.push('q', matrix(m))
      if (node.opacity !== undefined && node.opacity < 1) {
        this.ops.push(`/${this.gstateId(node.opacity, node.blendMode ?? null)} gs`)
      }
      const skip = new Set([node.clipChildId ?? null, node.maskChildId ?? null].filter((id): id is string => id !== null))
      for (const child of node.children) {
        if (!skip.has(child.id)) this.draw(child, opacity)
      }
      this.ops.push('Q')
      return
    }
    if (node.type === 'image') return
    if (node.type === 'text') {
      this.text(node, opacity)
      return
    }
    this.shape(node, m, opacity)
  }

  private text(node: TextNode, opacity: number): void {
    const style = node.style
    this.ops.push('q', matrix(matrixFor(node)))
    this.applyState(style, opacity)
    const [r, g, b] = rgb(style.fill)
    const estimated = node.text.length * node.fontSize * 0.55
    const x = node.align === 'center' ? (node.width - estimated) / 2 : node.align === 'right' ? node.width - estimated : 0
    this.ops.push(`${num(r)} ${num(g)} ${num(b)} rg`)
    this.ops.push('BT', `/F1 ${num(node.fontSize)} Tf`, `${num(x)} ${num(node.fontSize)} Td`, `(${escapeText(node.text)}) Tj`, 'ET')
    this.ops.push('Q')
  }

  private shape(node: ShapeNode, m: Matrix, opacity: number): void {
    const style = node.style
    const paint = this.shapeStyle(style)
    this.ops.push('q', matrix(m))
    this.applyState(style, opacity)
    if (paint.fill !== null) {
      const [r, g, b] = rgb(paint.fill)
      this.ops.push(`${num(r)} ${num(g)} ${num(b)} rg`)
    }
    if (paint.stroke !== null) {
      const [r, g, b] = rgb(paint.stroke)
      this.ops.push(`${num(r)} ${num(g)} ${num(b)} RG`, `${num(paint.width)} w`)
      this.ops.push(style.stroke?.cap === 'round' ? '1 J' : style.stroke?.cap === 'square' ? '2 J' : '0 J')
      this.ops.push(style.stroke?.join === 'round' ? '1 j' : style.stroke?.join === 'bevel' ? '2 j' : '0 j')
      const dash = style.stroke?.dash
      if (dash !== undefined && dash.length > 0) this.ops.push(`[${dash.map(num).join(' ')}] 0 d`)
    }
    this.geometry(node)
    if (paint.fill !== null && paint.stroke !== null) this.ops.push('B')
    else if (paint.fill !== null) this.ops.push('f')
    else if (paint.stroke !== null) this.ops.push('S')
    this.ops.push('Q')
  }

  private geometry(node: ShapeNode): void {
    if (node.type === 'rect') {
      this.ops.push(`0 0 ${num(node.width)} ${num(node.height)} re`)
      return
    }
    if (node.type === 'ellipse') {
      const rx = node.width / 2
      const ry = node.height / 2
      const cx = rx
      const cy = ry
      const k = 0.5522847498
      this.ops.push(
        `${num(cx - rx)} ${num(cy)} m`,
        `${num(cx - rx)} ${num(cy + k * ry)} ${num(cx - k * rx)} ${num(cy + ry)} ${num(cx)} ${num(cy + ry)} c`,
        `${num(cx + k * rx)} ${num(cy + ry)} ${num(cx + rx)} ${num(cy + k * ry)} ${num(cx + rx)} ${num(cy)} c`,
        `${num(cx + rx)} ${num(cy - k * ry)} ${num(cx + k * rx)} ${num(cy - ry)} ${num(cx)} ${num(cy - ry)} c`,
        `${num(cx - k * rx)} ${num(cy - ry)} ${num(cx - rx)} ${num(cy - k * ry)} ${num(cx - rx)} ${num(cy)} c`,
        'h',
      )
      return
    }
    if (node.type === 'path') {
      const anchors = node.anchors
      if (anchors.length < 2) return
      this.ops.push(`${num(anchors[0].x)} ${num(anchors[0].y)} m`)
      const segments = node.closed ? anchors.length : anchors.length - 1
      for (let index = 0; index < segments; index += 1) {
        const from = anchors[index]
        const to = anchors[(index + 1) % anchors.length]
        this.ops.push(`${num(from.x + from.outX)} ${num(from.y + from.outY)} ${num(to.x + to.inX)} ${num(to.y + to.inY)} ${num(to.x)} ${num(to.y)} c`)
      }
      if (node.closed) this.ops.push('h')
      for (const contour of node.subpaths ?? []) {
        if (contour.length < 2) continue
        this.ops.push(`${num(contour[0].x)} ${num(contour[0].y)} m`)
        for (let index = 0; index < contour.length; index += 1) {
          const from = contour[index]
          const to = contour[(index + 1) % contour.length]
          this.ops.push(`${num(from.x + from.outX)} ${num(from.y + from.outY)} ${num(to.x + to.inX)} ${num(to.y + to.inY)} ${num(to.x)} ${num(to.y)} c`)
        }
        this.ops.push('h')
      }
      return
    }
    if (node.type === 'line') {
      const points = outlinePoints({ kind: 'line', width: node.width, height: node.height, lineFrom: node.from }) ?? []
      if (points.length >= 2) this.ops.push(`${num(points[0].x)} ${num(points[0].y)} m ${num(points[1].x)} ${num(points[1].y)} l`)
      return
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
    if (points === null || points.length < 2) return
    this.ops.push(`${num(points[0].x)} ${num(points[0].y)} m`)
    for (const point of points.slice(1)) this.ops.push(`${num(point.x)} ${num(point.y)} l`)
    if (node.type !== 'arc' || node.pie) this.ops.push('h')
  }
}

function pdfString(value: string): string {
  return `(${escapeText(value)})`
}

/** Builds a one-page PDF for the requested artboard. */
export function documentToPdf(document: Document, artboardId?: string | null, options: PdfExportOptions = {}): string {
  const artboard: Artboard =
    document.artboards.find((candidate) => candidate.id === artboardId) ?? document.artboards[0]
  const width = artboard?.width ?? 1200
  const height = artboard?.height ?? 800
  const bleedMm = Math.max(0, Math.min(20, options.bleedMm ?? 0))
  const bleed = bleedMm * MM_TO_POINTS
  const pageWidth = width + bleed * 2
  const pageHeight = height + bleed * 2
  const writer = new PdfWriter(
    { ...artboard, width, height },
    bleed,
    options.cropMarks === true,
    options.nativeManifest ?? null,
    options.registrationMarks === true,
    options.colourBars === true,
  )
  for (const child of document.root.children) writer.draw(child, 1)
  const content = writer.content()
  const marks = writer.marks()

  const gstates = writer.states()
  const gstateEntries = [...gstates.entries()]
  const gstateObjects: string[] = []
  let gstateIndex = 6
  for (const [, state] of gstateEntries) {
    const blend = state.blend === null || state.blend === 'normal' ? '' : ` /BM /${state.blend === 'color-dodge' ? 'ColorDodge' : state.blend === 'color-burn' ? 'ColorBurn' : state.blend === 'hard-light' ? 'HardLight' : state.blend === 'soft-light' ? 'SoftLight' : state.blend}`
    gstateObjects.push(`<< /Type /ExtGState /ca ${num(state.alpha)} /CA ${num(state.alpha)}${blend} >>`)
    gstateIndex += 1
  }
  const gstateResource = gstateEntries.length === 0
    ? ''
    : ` /ExtGState << ${gstateEntries.map(([key], index) => `/${`GS${index + 6}`} ${index + 6} 0 R`).join(' ')} >>`

  const marksId = 6 + gstateObjects.length
  const contents = marks === '' ? '4 0 R' : `[4 0 R ${marksId} 0 R]`
  const objects: string[] = []
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>'
  objects[3] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(pageWidth)} ${num(pageHeight)}] /BleedBox [0 0 ${num(pageWidth)} ${num(pageHeight)}] /TrimBox [${num(bleed)} ${num(bleed)} ${num(bleed + width)} ${num(bleed + height)}] /Resources << /Font << /F1 5 0 R >>${gstateResource} >> /Contents ${contents} >>`
  objects[4] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  for (let index = 0; index < gstateObjects.length; index += 1) objects[6 + index] = gstateObjects[index]
  if (marks !== '') objects[marksId] = `<< /Length ${marks.length} >>\nstream\n${marks}\nendstream`

  let pdf = '%PDF-1.4\n%Vectr\n'
  const offsets: number[] = []
  for (let index = 1; index < objects.length; index += 1) {
    const body = objects[index]
    if (body === undefined) continue
    offsets[index] = pdf.length
    pdf += `${index} 0 obj\n${body}\nendobj\n`
  }
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let index = 1; index < objects.length; index += 1) {
    pdf += `${String(offsets[index] ?? 0).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return pdf
}
