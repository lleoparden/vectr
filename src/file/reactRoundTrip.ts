/**
 * Round-trip reader for the React compiler (Phase 10.3).
 *
 * The compiler emits a deliberately small TSX grammar: exported functions, one returned JSX
 * expression, quoted class strings, inline style objects, text children, and inline SVG. This
 * module reads that grammar back without evaluating anything, rebuilds the element tree, and
 * compares it with the source document so the preview can prove that the emitted file still says
 * what the canvas says. It is a reader for Vectr's own output, not a general TSX parser.
 */

import { artboardRects } from '../doc/artboards.ts'
import { findNode } from '../doc/document.ts'
import type { Document, GroupNode, LayerNode, LeafNode, LineNode, PathNode } from '../doc/types.ts'
import { isGroup } from '../doc/types.ts'
import {
  compileDocument,
  linePointsFor,
  pathDataFor,
  polygonPointsFor,
  type CompileOptions,
  type CompileResult,
} from './react.ts'

export type ParsedStyle = Record<string, string | number>

export type ParsedNode = {
  tag: string
  className: string
  style: ParsedStyle
  attributes: Record<string, string>
  text: string
  children: ParsedNode[]
}

export type ParsedScene = {
  drawing: ParsedNode
  components: Map<string, ParsedNode>
}

export type RoundTripDifference = {
  component: string
  field: string
  expected: string
  actual: string
}

export type RoundTripResult = {
  compile: CompileResult
  parsed: ParsedScene | null
  parseError: string | null
  differences: RoundTripDifference[]
}

/** Most differences reported in one pass; the dialog can say the rest were truncated. */
const MAX_DIFFERENCES = 100
const TOLERANCE = 0.011

class ParseError extends Error {}

class MarkupReader {
  private index = 0

  private readonly source: string

  constructor(source: string) {
    this.source = source
  }

  parse(): ParsedNode {
    this.skipWhitespace()
    const node = this.parseElement()
    this.skipWhitespace()
    if (this.index !== this.source.length) this.fail('unexpected content after the root element')
    return node
  }

  private fail(message: string): never {
    const near = this.source.slice(Math.max(0, this.index - 24), this.index + 24)
    throw new ParseError(`${message} at offset ${this.index}: ${JSON.stringify(near)}`)
  }

  private skipWhitespace(): void {
    while (this.index < this.source.length && /\s/.test(this.source[this.index])) this.index += 1
  }

  private readName(): string {
    const start = this.index
    while (this.index < this.source.length && /[A-Za-z0-9_$:-]/.test(this.source[this.index])) this.index += 1
    if (this.index === start) this.fail('expected a tag or attribute name')
    return this.source.slice(start, this.index)
  }

  private readQuoted(): string {
    const start = this.index
    this.index += 1
    let escaped = false
    while (this.index < this.source.length) {
      const character = this.source[this.index]
      this.index += 1
      if (escaped) {
        escaped = false
        continue
      }
      if (character === '\\') {
        escaped = true
        continue
      }
      if (character === '"') {
        const literal = this.source.slice(start, this.index)
        try {
          return JSON.parse(literal) as string
        } catch {
          this.fail('the quoted value is not a valid string literal')
        }
      }
    }
    this.fail('unterminated string literal')
  }

  private readBraced(): string {
    const start = this.index
    if (this.source[this.index] !== '{') this.fail('expected an expression')
    let depth = 0
    let inString = false
    let escaped = false
    while (this.index < this.source.length) {
      const character = this.source[this.index]
      this.index += 1
      if (inString) {
        if (escaped) escaped = false
        else if (character === '\\') escaped = true
        else if (character === '"') inString = false
        continue
      }
      if (character === '"') {
        inString = true
        continue
      }
      if (character === '{') depth += 1
      if (character === '}') {
        depth -= 1
        if (depth === 0) return this.source.slice(start, this.index)
      }
    }
    this.fail('unterminated expression')
  }

  private parseElement(): ParsedNode {
    if (this.source[this.index] !== '<') this.fail('expected an element')
    this.index += 1
    if (this.source[this.index] === '/') this.fail('unexpected closing tag')
    const tag = this.readName()
    const node: ParsedNode = { tag, className: '', style: {}, attributes: {}, text: '', children: [] }

    for (;;) {
      this.skipWhitespace()
      if (this.source.startsWith('/>', this.index)) {
        this.index += 2
        return node
      }
      if (this.source[this.index] === '>') {
        this.index += 1
        break
      }
      const name = this.readName()
      this.skipWhitespace()
      if (this.source[this.index] !== '=') {
        node.attributes[name] = ''
        continue
      }
      this.index += 1
      this.skipWhitespace()
      const character = this.source[this.index]
      if (character === '"') {
        const value = this.readQuoted()
        if (name === 'className') node.className = value
        else node.attributes[name] = value
      } else if (character === '{') {
        const expression = this.readBraced()
        const inner = expression.slice(1, -1).trim()
        if (name === 'style') node.style = parseStyleObject(inner, this)
        else if (name === 'className') node.className = parseStringExpression(inner, this)
        else node.attributes[name] = parseStringExpression(inner, this)
      } else {
        this.fail(`unsupported value for ${name}`)
      }
    }

    for (;;) {
      this.skipWhitespace()
      if (this.source.startsWith('</', this.index)) {
        this.index += 2
        const closing = this.readName()
        if (closing !== tag) this.fail(`expected </${tag}>, found </${closing}>`)
        this.skipWhitespace()
        if (this.source[this.index] !== '>') this.fail('expected > after the closing tag')
        this.index += 1
        return node
      }
      if (this.index >= this.source.length) this.fail(`missing </${tag}>`)
      if (this.source[this.index] === '<') {
        node.children.push(this.parseElement())
        continue
      }
      if (this.source[this.index] === '{') {
        const expression = this.readBraced()
        const inner = expression.slice(1, -1).trim()
        if (!inner.startsWith('"')) this.fail('only quoted text expressions are supported')
        node.text += parseStringExpression(inner, this)
        continue
      }
      this.fail('unexpected child content')
    }
  }
}

function parseStringExpression(expression: string, reader: MarkupReader): string {
  try {
    return JSON.parse(expression) as string
  } catch {
    throw new ParseError(`unsupported expression: ${expression.slice(0, 40)}`)
  }
}

function parseStyleObject(inner: string, reader: MarkupReader): ParsedStyle {
  const style: ParsedStyle = {}
  // A style expression is `{{ ... }}`; the markdown reader already removed the outer braces,
  // so strip the object's own pair before splitting entries.
  let object = inner.trim()
  if (object.startsWith('{') && object.endsWith('}')) object = object.slice(1, -1)
  for (const part of splitTopLevel(object)) {
    const colon = part.indexOf(':')
    if (colon < 0) throw new ParseError(`unsupported style entry: ${part}`)
    const key = part.slice(0, colon).trim()
    const raw = part.slice(colon + 1).trim()
    if (key === '') throw new ParseError('empty style key')
    if (raw.startsWith('"')) style[key] = parseStringExpression(raw, reader)
    else if (/^-?\d+(?:\.\d+)?$/.test(raw)) style[key] = Number(raw)
    else throw new ParseError(`unsupported style value for ${key}: ${raw}`)
  }
  return style
}

/** Splits on commas that are not inside a string literal. */
function splitTopLevel(source: string): string[] {
  const parts: string[] = []
  let start = 0
  let inString = false
  let escaped = false
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    if (inString) {
      if (escaped) escaped = false
      else if (character === '\\') escaped = true
      else if (character === '"') inString = false
      continue
    }
    if (character === '"') inString = true
    else if (character === ',') {
      parts.push(source.slice(start, index).trim())
      start = index + 1
    }
  }
  const tail = source.slice(start).trim()
  if (tail !== '') parts.push(tail)
  return parts.filter(Boolean)
}

/** Reads the compiler's own TSX output back into elements. */
export function parseReactTsx(code: string): { scene: ParsedScene | null; error: string | null } {
  const withoutHeader = code.replace(/^\/\*\*[\s\S]*?\*\/\s*/, '')
  const pattern = /export function ([A-Za-z_$][\w$]*)\(\) \{\r?\n  return \(\r?\n([\s\S]*?)\r?\n  \)\r?\n\}/g
  const components = new Map<string, ParsedNode>()
  let match: RegExpExecArray | null
  try {
    while ((match = pattern.exec(withoutHeader)) !== null) {
      components.set(match[1], new MarkupReader(match[2]).parse())
    }
    const drawing = components.get('Drawing')
    if (drawing === undefined) return { scene: null, error: 'the output has no Drawing component' }
    components.delete('Drawing')
    return { scene: { drawing, components }, error: null }
  } catch (cause) {
    return { scene: null, error: cause instanceof Error ? cause.message : String(cause) }
  }
}

/** CSS values encoded by the compiler's class vocabulary, for the dialog's safe preview. */
export function cssFromClassNames(className: string): ParsedStyle {
  const style: ParsedStyle = {}
  for (const token of className.split(/\s+/).filter(Boolean)) {
    if (token === 'absolute' || token === 'relative') style.position = token
    else if (token === 'overflow-hidden' || token === 'overflow-visible') style.overflow = token.slice('overflow-'.length)
    else if (token === 'bg-white') style.backgroundColor = '#ffffff'
    else if (token === 'rounded-full') style.borderRadius = 9999
    else if (token === 'object-cover') style.objectFit = 'cover'
    else if (token === 'whitespace-pre-wrap') style.whiteSpace = 'pre-wrap'
    else {
      const arbitrary = /^(left|top|h|w|border|rounded)-\[(-?\d+(?:\.\d+)?)px\]$/.exec(token)
      if (arbitrary !== null) {
        const value = Number(arbitrary[2])
        if (arbitrary[1] === 'left') style.left = value
        if (arbitrary[1] === 'top') style.top = value
        if (arbitrary[1] === 'h') style.height = value
        if (arbitrary[1] === 'w') style.width = value
        if (arbitrary[1] === 'border') {
          style.borderWidth = value
          style.borderStyle = 'solid'
        }
        if (arbitrary[1] === 'rounded') style.borderRadius = value
        continue
      }
      const background = /^bg-\[(#[0-9a-fA-F]{3,8})\]$/.exec(token)
      if (background !== null) {
        style.backgroundColor = background[1]
        continue
      }
      const borderColor = /^border-\[(#[0-9a-fA-F]{3,8})\]$/.exec(token)
      if (borderColor !== null) {
        style.borderColor = borderColor[1]
        style.borderStyle = 'solid'
      }
    }
  }
  return style
}

/** Everything the preview needs for one element, with inline style taking precedence. */
export function previewStyleFor(node: ParsedNode): ParsedStyle {
  return { ...cssFromClassNames(node.className), ...node.style }
}

function classNameNumber(className: string, prefix: 'left' | 'top' | 'height' | 'width'): number | null {
  const token = prefix === 'height' ? 'h' : prefix === 'width' ? 'w' : prefix
  const match = new RegExp(`(?:^| )${token}-\\[(-?\\d+(?:\\.\\d+)?)px\\]`).exec(className)
  return match === null ? null : Number(match[1])
}

function sameNumber(left: number, right: number): boolean {
  return Math.abs(left - right) <= TOLERANCE
}

function expectedTag(node: LayerNode, missingAsset: boolean): string {
  if (isGroup(node)) return 'div'
  if (node.type === 'image') return missingAsset ? 'div' : 'img'
  if (node.type === 'text') return 'p'
  if (node.type === 'rect' || node.type === 'ellipse') return 'div'
  return 'svg'
}

function firstShapeElement(node: ParsedNode): ParsedNode | null {
  return node.children.find((child) => ['line', 'path', 'polygon', 'polyline'].includes(child.tag)) ?? null
}

/**
 * Compares the emitted TSX with the document it came from. The compiler's own outcomes map
 * components to nodes, so the comparison cannot drift into a second naming scheme.
 */
export function roundTripDocument(document: Document, options: CompileOptions = {}): RoundTripResult {
  const compile = compileDocument(document, options)
  return compare(document, compile, compile.code, options)
}

/**
 * Compares an arbitrary TSX string against the document. The dialog and the tests use this to
 * prove that a change in the emitted file is caught, not just that clean output agrees with
 * itself.
 */
export function roundTripTsx(document: Document, code: string, options: CompileOptions = {}): RoundTripResult {
  return compare(document, compileDocument(document, options), code, options)
}

function compare(
  document: Document,
  compile: CompileResult,
  code: string,
  options: CompileOptions,
): RoundTripResult {
  const { scene, error } = parseReactTsx(code)
  const differences: RoundTripDifference[] = []
  const add = (component: string, field: string, expected: string, actual: string): void => {
    if (differences.length < MAX_DIFFERENCES) differences.push({ component, field, expected, actual })
  }
  if (scene === null) return { compile, parsed: null, parseError: error, differences }

  const componentFor = new Map(compile.outcomes.map((outcome) => [outcome.nodeId, outcome.component]))
  const missing = new Set(compile.missingAssets)

  const artboard = artboardRects(document).find((candidate) => candidate.id === options.artboardId) ?? artboardRects(document)[0]
  if (artboard !== undefined) {
    const width = classNameNumber(scene.drawing.className, 'width')
    const height = classNameNumber(scene.drawing.className, 'height')
    if (width === null || !sameNumber(width, artboard.width)) add('Drawing', 'width', String(artboard.width), String(width))
    if (height === null || !sameNumber(height, artboard.height)) add('Drawing', 'height', String(artboard.height), String(height))
  }

  const topLevel = document.root.children
    .filter((node) => !node.hidden && componentFor.has(node.id))
    .map((node) => componentFor.get(node.id) ?? '')
  const drawingChildren = scene.drawing.children.filter((child) => /^[A-Z]/.test(child.tag)).map((child) => child.tag)
  if (topLevel.join(',') !== drawingChildren.join(',')) {
    add('Drawing', 'children', topLevel.join(', '), drawingChildren.join(', '))
  }

  for (const outcome of compile.outcomes) {
    const node = findNode(document, outcome.nodeId)
    const parsed = scene.components.get(outcome.component)
    if (node === null || parsed === undefined) {
      add(outcome.component, 'component', node === null ? 'source node' : 'emitted component', parsed === undefined ? 'missing' : 'present')
      continue
    }
    const tag = expectedTag(node, node.type === 'image' && missing.has(node.assetId))
    if (parsed.tag !== tag) add(outcome.component, 'tag', tag, parsed.tag)

    const left = classNameNumber(parsed.className, 'left')
    const top = classNameNumber(parsed.className, 'top')
    if (left === null || !sameNumber(left, node.transform.x)) {
      add(outcome.component, 'left', String(node.transform.x), String(left))
    }
    if (top === null || !sameNumber(top, node.transform.y)) {
      add(outcome.component, 'top', String(node.transform.y), String(top))
    }

    if (isGroup(node)) {
      compareGroup(node, parsed, outcome.component, componentFor, add)
      continue
    }
    const leaf = node as LeafNode
    // Text is content-sized in the emitted markup; only its position is pinned by classes.
    if (leaf.type !== 'text') {
      const width = classNameNumber(parsed.className, 'width')
      const height = classNameNumber(parsed.className, 'height')
      if (width === null || !sameNumber(width, leaf.width)) add(outcome.component, 'width', String(leaf.width), String(width))
      if (height === null || !sameNumber(height, leaf.height)) add(outcome.component, 'height', String(leaf.height), String(height))
    }

    if (leaf.type === 'text') {
      if (parsed.text !== leaf.text) add(outcome.component, 'text', JSON.stringify(leaf.text), JSON.stringify(parsed.text))
      if (String(parsed.style.color ?? '') !== leaf.style.fill) {
        add(outcome.component, 'color', leaf.style.fill, String(parsed.style.color ?? ''))
      }
      continue
    }
    if (leaf.type === 'image') {
      const fileName = compile.assets.find((asset) => asset.assetId === leaf.assetId)?.fileName
      const expected = fileName === undefined ? '' : `./assets/${fileName}`
      if ((parsed.attributes.src ?? '') !== expected) {
        add(outcome.component, 'src', expected, parsed.attributes.src ?? '')
      }
      continue
    }
    if (leaf.type === 'rect' || leaf.type === 'ellipse') {
      compareBoxPaint(leaf, parsed, outcome.component, add)
      continue
    }
    compareSvgShape(leaf, parsed, outcome.component, add)
  }

  return { compile, parsed: scene, parseError: null, differences }
}

function compareGroup(
  node: GroupNode,
  parsed: ParsedNode,
  component: string,
  componentFor: Map<string, string>,
  add: (component: string, field: string, expected: string, actual: string) => void,
): void {
  const expected = node.children
    .filter((child) => !child.hidden && child.id !== node.clipChildId && child.id !== node.maskChildId)
    .map((child) => componentFor.get(child.id) ?? '')
    .filter(Boolean)
  const actual = parsed.children.filter((child) => /^[A-Z]/.test(child.tag)).map((child) => child.tag)
  if (expected.join(',') !== actual.join(',')) add(component, 'children', expected.join(', '), actual.join(', '))
  const clip = parsed.children.find((child) => child.tag === 'svg' && child.children.some((entry) => entry.tag === 'defs'))
  if (node.clipChildId != null) {
    const expectedId = `clip-${component}`
    const clipPath = clip?.children.flatMap((child) => child.children).find((child) => child.tag === 'clipPath')
    if (clip === undefined || clipPath === undefined) add(component, 'clipPath', expectedId, 'missing')
    else if (clipPath.attributes.id !== expectedId) add(component, 'clipPath.id', expectedId, clipPath.attributes.id ?? '')
    if (String(parsed.style.clipPath ?? '') !== `url(#${expectedId})`) {
      add(component, 'clipPath.style', `url(#${expectedId})`, String(parsed.style.clipPath ?? ''))
    }
  }
}

function compareBoxPaint(
  node: LeafNode & { cornerRadius?: number },
  parsed: ParsedNode,
  component: string,
  add: (component: string, field: string, expected: string, actual: string) => void,
): void {
  const style = node.style
  const gradient = style.fills?.[0]?.gradient ?? style.gradient
  if (gradient !== null && gradient !== undefined) {
    if (String(parsed.style.backgroundImage ?? '') === '') {
      add(component, 'backgroundImage', 'gradient', 'missing')
    }
    return
  }
  if (style.patternId !== undefined || style.mesh !== undefined || style.freeform !== undefined) return
  if ((style.fills?.length ?? 0) > 1) return
  const fill = style.fills?.[0]?.color ?? style.fill
  if ((style.fillOpacity ?? 1) < 1) {
    const background = String(parsed.style.background ?? '')
    if (background === '') add(component, 'background', 'rgba fill', 'missing')
    return
  }
  if (node.type === 'ellipse' && !parsed.className.split(' ').includes('rounded-full')) {
    add(component, 'radius', 'rounded-full', 'missing')
  }
  const expectedClass = `bg-[${fill}]`
  if (!parsed.className.split(' ').includes(expectedClass)) {
    add(component, 'fill', expectedClass, parsed.className || '(no classes)')
  }
}

function compareSvgShape(
  node: LeafNode,
  parsed: ParsedNode,
  component: string,
  add: (component: string, field: string, expected: string, actual: string) => void,
): void {
  const viewBox = `0 0 ${round(node.width)} ${round(node.height)}`
  if ((parsed.attributes.viewBox ?? '') !== viewBox) {
    add(component, 'viewBox', viewBox, parsed.attributes.viewBox ?? '')
  }
  const shape = firstShapeElement(parsed)
  if (shape === null) {
    add(component, 'geometry', 'an SVG shape', 'missing')
    return
  }
  if (node.type === 'line') {
    const points = linePointsFor(node as LineNode)
    if (points.length < 2) return
    compareAttribute(component, 'x1', points[0].x, shape.attributes.x1, add)
    compareAttribute(component, 'y1', points[0].y, shape.attributes.y1, add)
    compareAttribute(component, 'x2', points[1].x, shape.attributes.x2, add)
    compareAttribute(component, 'y2', points[1].y, shape.attributes.y2, add)
    return
  }
  if (node.type === 'path') {
    const expected = pathDataFor(node as PathNode)
    if ((shape.attributes.d ?? '') !== expected) add(component, 'path d', expected, shape.attributes.d ?? '')
    return
  }
  if (node.type === 'polygon' || node.type === 'star' || node.type === 'arc') {
    const expected = polygonPointsFor(node) ?? ''
    const expectedTag = node.type === 'arc' && !node.pie ? 'polyline' : 'polygon'
    if (shape.tag !== expectedTag) add(component, 'geometry tag', expectedTag, shape.tag)
    if ((shape.attributes.points ?? '') !== expected) add(component, 'points', expected, shape.attributes.points ?? '')
    const gradient = node.style.fills?.[0]?.gradient ?? node.style.gradient
    if (expectedTag === 'polygon' && gradient !== null && gradient !== undefined) {
      const expectedFill = `url(#paint-${component})`
      if ((shape.attributes.fill ?? '') !== expectedFill) add(component, 'fill', expectedFill, shape.attributes.fill ?? '')
    }
  }
}

function compareAttribute(
  component: string,
  field: string,
  expected: number,
  actual: string | undefined,
  add: (component: string, field: string, expected: string, actual: string) => void,
): void {
  const parsed = actual === undefined ? Number.NaN : Number(actual)
  if (Number.isNaN(parsed) || !sameNumber(parsed, expected)) add(component, field, String(expected), actual ?? '')
}

function round(value: number): string {
  return String(Math.round(value * 100) / 100)
}
