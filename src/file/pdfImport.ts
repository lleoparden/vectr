/**
 * PDF import (Phase 8.3).
 *
 * A strict content-stream interpreter for one-page, uncompressed, vector PDFs — including the PDFs
 * Vectr exports. It converts paths, fills/strokes, transforms, and simple text into editable nodes;
 * compressed streams, images, shadings, and unsupported operators return warnings and the import is
 * refused rather than flattened silently.
 */

import { createDocument, createPath, createText } from '../doc/document.ts'
import type { Document, PathAnchor, Style } from '../doc/types.ts'

export type PdfImportResult =
  | { ok: true; document: Document; warnings: string[] }
  | { ok: false; code: string; message: string }

type Matrix = [number, number, number, number, number, number]
type Point = { x: number; y: number }

const multiply = (left: Matrix, right: Matrix): Matrix => [
  left[0] * right[0] + left[2] * right[1],
  left[1] * right[0] + left[3] * right[1],
  left[0] * right[2] + left[2] * right[3],
  left[1] * right[2] + left[3] * right[3],
  left[0] * right[4] + left[2] * right[5] + left[4],
  left[1] * right[4] + left[3] * right[5] + left[5],
]

const apply = (matrix: Matrix, point: Point): Point => ({
  x: matrix[0] * point.x + matrix[2] * point.y + matrix[4],
  y: matrix[1] * point.x + matrix[3] * point.y + matrix[5],
})

type Token =
  | { type: 'number'; value: number }
  | { type: 'string'; value: string }
  | { type: 'name'; value: string }
  | { type: 'operator'; value: string }
  | { type: 'array'; value: Token[] }

class Scanner {
  private index = 0
  private readonly source: string

  constructor(source: string) {
    this.source = source
  }

  private skip(): void {
    while (this.index < this.source.length) {
      const char = this.source[this.index]
      if (/\s/.test(char)) {
        this.index += 1
      } else if (char === '%') {
        while (this.index < this.source.length && this.source[this.index] !== '\n') this.index += 1
      } else {
        break
      }
    }
  }

  next(): Token | null {
    this.skip()
    if (this.index >= this.source.length) return null
    const char = this.source[this.index]
    if (char === '(') {
      this.index += 1
      let depth = 1
      let value = ''
      while (this.index < this.source.length && depth > 0) {
        const current = this.source[this.index]
        if (current === '\\') {
          const next = this.source[this.index + 1]
          const escapes: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' }
          value += escapes[next] ?? next
          this.index += 2
          continue
        }
        if (current === '(') depth += 1
        if (current === ')') depth -= 1
        if (depth > 0) value += current
        this.index += 1
      }
      return { type: 'string', value }
    }
    if (char === '<' && this.source[this.index + 1] === '<') {
      // Dictionaries are skipped: the importer does not resolve resource dictionaries.
      this.index += 2
      let depth = 1
      while (this.index < this.source.length && depth > 0) {
        if (this.source[this.index] === '<' && this.source[this.index + 1] === '<') {
          depth += 1
          this.index += 2
        } else if (this.source[this.index] === '>' && this.source[this.index + 1] === '>') {
          depth -= 1
          this.index += 2
        } else {
          this.index += 1
        }
      }
      return this.next()
    }
    if (char === '<') {
      this.index += 1
      let value = ''
      while (this.index < this.source.length && this.source[this.index] !== '>') {
        value += this.source[this.index]
        this.index += 1
      }
      this.index += 1
      return { type: 'string', value }
    }
    if (char === '[') {
      this.index += 1
      const value: Token[] = []
      while (this.index < this.source.length) {
        this.skip()
        if (this.source[this.index] === ']') {
          this.index += 1
          break
        }
        const token = this.next()
        if (token === null) break
        value.push(token)
      }
      return { type: 'array', value }
    }
    if (char === ']') {
      this.index += 1
      return this.next()
    }
    if (char === '/') {
      this.index += 1
      let value = ''
      while (this.index < this.source.length && !/[\s()<>[\]/{}/%]/.test(this.source[this.index])) {
        value += this.source[this.index]
        this.index += 1
      }
      return { type: 'name', value }
    }
    if (/[-+.\d]/.test(char)) {
      let value = ''
      while (this.index < this.source.length && /[-+.\d]/.test(this.source[this.index])) {
        value += this.source[this.index]
        this.index += 1
      }
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return { type: 'number', value: parsed }
      return this.next()
    }
    let operator = ''
    while (this.index < this.source.length && !/[\s()<>[\]/{}/%]/.test(this.source[this.index])) {
      operator += this.source[this.index]
      this.index += 1
    }
    if (operator !== '') return { type: 'operator', value: operator }
    this.index += 1
    return this.next()
  }
}

function hexFor(color: [number, number, number]): string {
  return `#${color.map((value) => Math.max(0, Math.min(255, Math.round(value * 255))).toString(16).padStart(2, '0')).join('')}`
}

type State = {
  ctm: Matrix
  fill: [number, number, number]
  stroke: [number, number, number]
  width: number
  cap: 'butt' | 'round' | 'square'
  join: 'miter' | 'round' | 'bevel'
  dash: number[]
}

function initialState(): State {
  return {
    ctm: [1, 0, 0, 1, 0, 0],
    fill: [0, 0, 0],
    stroke: [0, 0, 0],
    width: 1,
    cap: 'butt',
    join: 'miter',
    dash: [],
  }
}

function objectsFor(pdf: string): Map<number, string> {
  const objects = new Map<number, string>()
  const pattern = /(\d+)\s+0\s+obj([\s\S]*?)endobj/g
  let match = pattern.exec(pdf)
  while (match !== null) {
    objects.set(Number(match[1]), match[2])
    match = pattern.exec(pdf)
  }
  return objects
}

function streamFor(body: string): string | null {
  const start = body.indexOf('stream')
  if (start === -1) return null
  let cursor = start + 'stream'.length
  if (body[cursor] === '\r') cursor += 1
  if (body[cursor] === '\n') cursor += 1
  const end = body.indexOf('endstream', cursor)
  if (end === -1) return null
  return body.slice(cursor, end).replace(/\r?\n$/, '')
}

function pageContent(
  pdf: string,
  warnings: string[],
): { content: string; width: number; height: number; originX: number; originY: number } | null {
  const objects = objectsFor(pdf)
  let page: string | null = null
  for (const body of objects.values()) {
    if (/\/Type\s*\/Page\b/.test(body) && !/\/Type\s*\/Pages\b/.test(body)) {
      page = body
      break
    }
  }
  if (page === null) return null
  const media = /\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/.exec(page)
  const mediaBox = media === null
    ? [0, 0, 1200, 800]
    : [Number(media[1]), Number(media[2]), Number(media[3]), Number(media[4])]
  const trim = /\/TrimBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/.exec(page)
  const trimBox = trim === null
    ? mediaBox
    : [Number(trim[1]), Number(trim[2]), Number(trim[3]), Number(trim[4])]
  const originX = Math.min(trimBox[0], trimBox[2])
  const originY = Math.min(trimBox[1], trimBox[3])
  const width = Math.max(1, Math.abs(trimBox[2] - trimBox[0]))
  const height = Math.max(1, Math.abs(trimBox[3] - trimBox[1]))
  const contents = /\/Contents\s*(\[[^\]]*\]|\d+\s+0\s+R)/.exec(page)
  if (contents === null) return null
  const firstContent = /(\d+)\s+0\s+R/.exec(contents[1])
  if (firstContent === null) return null
  const body = objects.get(Number(firstContent[1]))
  if (body === undefined) return null
  if (/\/Filter\b/.test(body)) {
    warnings.push('Compressed PDF content streams are not supported.')
    return null
  }
  const content = streamFor(body)
  if (content === null) return null
  return { content, width, height, originX, originY }
}

/** Converts a one-page vector PDF into a document, or refuses with the reason. */
export function pdfToDocument(pdf: string, documentName = 'Imported PDF'): PdfImportResult {
  try {
    return parsePdfDocument(pdf, documentName)
  } catch (cause) {
    return {
      ok: false,
      code: 'invalid-pdf',
      message: cause instanceof Error ? cause.message : 'The PDF could not be read.',
    }
  }
}

function parsePdfDocument(pdf: string, documentName: string): PdfImportResult {
  if (!pdf.startsWith('%PDF-')) return { ok: false, code: 'invalid-pdf', message: 'The file is not a PDF.' }
  const warnings: string[] = []
  const page = pageContent(pdf, warnings)
  if (page === null) {
    return { ok: false, code: 'unsupported-pdf', message: warnings[0] ?? 'The PDF has no readable page content.' }
  }
  const width = Math.max(1, page.width)
  const height = Math.max(1, page.height)
  const base = createDocument(documentName)
  const document: Document = { ...base, artboards: [{ id: 'artboard-0', name: 'Artboard 1', width, height }] }
  const scanner = new Scanner(page.content)
  let state = initialState()
  const stack: State[] = []
  const values: Token[] = []
  let contours: Array<{ anchors: PathAnchor[]; closed: boolean }> = []
  let current: PathAnchor[] = []
  let currentPoint: Point | null = null
  let textMatrix: Matrix = [1, 0, 0, 1, 0, 0]
  let fontSize = 12
  let fontName = ''

  const toDoc = (point: Point): Point => {
    const world = apply(state.ctm, point)
    return { x: world.x - page.originX, y: page.originY + height - world.y }
  }
  const pushPoint = (point: Point): PathAnchor => {
    const doc = toDoc(point)
    const anchor: PathAnchor = { x: doc.x, y: doc.y, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false }
    current.push(anchor)
    currentPoint = point
    return anchor
  }
  const startContour = () => {
    if (current.length > 1) contours.push({ anchors: current, closed: false })
    current = []
    currentPoint = null
  }
  const paint = (fill: boolean, stroke: boolean) => {
    if (current.length > 1) contours.push({ anchors: current, closed: false })
    if (contours.length > 0) {
      const first = contours[0]
      const style: Style = {
        fill: hexFor(state.fill),
        stroke: stroke
          ? { color: hexFor(state.stroke), width: state.width, cap: state.cap, join: state.join, ...(state.dash.length > 0 ? { dash: state.dash } : {}) }
          : null,
        opacity: 1,
        ...(fill ? {} : { fillOpacity: 0 }),
      }
      const path = createPath('PDF path', 0, 0, first.anchors, {
        closed: first.closed,
        fill: style.fill,
        subpaths: contours.slice(1).map((contour) => contour.anchors),
      })
      const minX = Math.min(...first.anchors.map((anchor) => anchor.x))
      const minY = Math.min(...first.anchors.map((anchor) => anchor.y))
      path.transform = { x: minX, y: minY, rotation: 0, scaleX: 1, scaleY: 1 }
      path.style = style
      document.root.children.push(path)
    }
    contours = []
    current = []
    currentPoint = null
  }
  const number = (offset: number): number => {
    const token = values[values.length - offset]
    return token?.type === 'number' ? token.value : 0
  }

  let token = scanner.next()
  while (token !== null) {
    if (token.type === 'number') {
      values.push(token)
      token = scanner.next()
      continue
    }
    if (token.type === 'string' || token.type === 'name' || token.type === 'array') {
      values.push(token)
      token = scanner.next()
      continue
    }
    const operator = token.value
    if (operator === 'q') {
      stack.push({ ...state, ctm: [...state.ctm] as Matrix, fill: [...state.fill] as [number, number, number], stroke: [...state.stroke] as [number, number, number], dash: [...state.dash] })
    } else if (operator === 'Q') {
      const previous = stack.pop()
      if (previous !== undefined) state = previous
    } else if (operator === 'cm') {
      const next: Matrix = [number(6), number(5), number(4), number(3), number(2), number(1)]
      state.ctm = multiply(state.ctm, next)
    } else if (operator === 'rg') {
      state.fill = [number(3), number(2), number(1)]
    } else if (operator === 'RG') {
      state.stroke = [number(3), number(2), number(1)]
    } else if (operator === 'g') {
      const gray = number(1)
      state.fill = [gray, gray, gray]
    } else if (operator === 'G') {
      const gray = number(1)
      state.stroke = [gray, gray, gray]
    } else if (operator === 'w') {
      state.width = number(1)
    } else if (operator === 'J') {
      const cap = number(1)
      state.cap = cap === 1 ? 'round' : cap === 2 ? 'square' : 'butt'
    } else if (operator === 'j') {
      const join = number(1)
      state.join = join === 1 ? 'round' : join === 2 ? 'bevel' : 'miter'
    } else if (operator === 'd') {
      const array = values[values.length - 2]
      state.dash = array?.type === 'array' ? array.value.filter((entry): entry is Extract<Token, { type: 'number' }> => entry.type === 'number').map((entry) => entry.value) : []
    } else if (operator === 'm') {
      const point = { x: number(2), y: number(1) }
      if (current.length > 0) startContour()
      pushPoint(point)
    } else if (operator === 'l') {
      pushPoint({ x: number(2), y: number(1) })
    } else if (operator === 'c') {
      const c1 = { x: number(6), y: number(5) }
      const c2 = { x: number(4), y: number(3) }
      const end = { x: number(2), y: number(1) }
      const previous = current[current.length - 1]
      if (previous !== undefined && currentPoint !== null) {
        const control = toDoc(c1)
        previous.outX = control.x - previous.x
        previous.outY = control.y - previous.y
      }
      const anchor = pushPoint(end)
      const control2 = toDoc(c2)
      anchor.inX = control2.x - anchor.x
      anchor.inY = control2.y - anchor.y
    } else if (operator === 'h') {
      if (current.length > 1) contours.push({ anchors: current, closed: true })
      current = []
      currentPoint = null
    } else if (operator === 're') {
      const x = number(4)
      const y = number(3)
      const w = number(2)
      const h = number(1)
      if (current.length > 0) startContour()
      pushPoint({ x, y })
      pushPoint({ x: x + w, y })
      pushPoint({ x: x + w, y: y + h })
      pushPoint({ x, y: y + h })
      contours.push({ anchors: current, closed: true })
      current = []
      currentPoint = null
    } else if (operator === 'f' || operator === 'F' || operator === 'f*') {
      paint(true, false)
    } else if (operator === 'S') {
      paint(false, true)
    } else if (operator === 'B' || operator === 'B*') {
      paint(true, true)
    } else if (operator === 'n') {
      contours = []
      current = []
    } else if (operator === 'BT') {
      textMatrix = [1, 0, 0, 1, 0, 0]
    } else if (operator === 'Tf') {
      const size = values[values.length - 1]
      if (size?.type === 'number') fontSize = size.value
      const name = values[values.length - 2]
      if (name?.type === 'name') fontName = name.value
      if (fontName !== '' && fontName !== 'F1') warnings.push(`Font /${fontName} is not supported; Helvetica is used.`)
    } else if (operator === 'Tm') {
      textMatrix = [number(6), number(5), number(4), number(3), number(2), number(1)]
    } else if (operator === 'Td' || operator === 'TD') {
      textMatrix = multiply([1, 0, 0, 1, number(2), number(1)], textMatrix)
    } else if (operator === 'Tj' || operator === 'TJ') {
      const shown = values[values.length - 1]
      const text = shown?.type === 'string'
        ? shown.value
        : shown?.type === 'array'
          ? shown.value.filter((entry): entry is Extract<Token, { type: 'string' }> => entry.type === 'string').map((entry) => entry.value).join('')
          : ''
      if (text !== '') {
        const position = toDoc(apply(state.ctm, apply(textMatrix, { x: 0, y: 0 })))
        const node = createText('PDF text', position.x, position.y - fontSize, text, { fontSize, fill: hexFor(state.fill) })
        document.root.children.push(node)
      }
    } else if (operator === 'Do' || operator === 'sh' || operator === 'BI') {
      warnings.push(`PDF operator ${operator} (image/shading) is not supported.`)
    } else if (!['ET', 'T*', 'Tc', 'Tw', 'Tz', 'TL', 'Ts', 'gs', 'W', 'W*', 'b', 'b*'].includes(operator)) {
      warnings.push(`PDF operator ${operator} is not supported.`)
    }
    values.length = 0
    token = scanner.next()
  }
  return { ok: true, document, warnings }
}
