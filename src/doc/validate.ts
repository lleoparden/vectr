/**
 * Document validation (issue #18).
 *
 * Every command validates before it mutates, and open/deserialize reuses the same
 * checks (slice #19). Error codes are stable strings so the UI, the tests, and
 * later surfaces (files, MCP) can act on them without parsing messages.
 */

import { findNode, findParent, findWithin } from './document.ts'
import { MAX_TEXT_LENGTH } from './document.ts'
import { BLEND_MODES, isGroup, isImage, isShape, isText, SUPPORTED_FORMAT_VERSION_LIST, type Document, type GroupNode, type LayerNode, type NodeId } from './types.ts'
import { strokeStyleProblem } from './strokeStyle.ts'
import { gradientProblem } from './gradient.ts'
import { effectsProblem } from './effects.ts'
import { patternsProblem } from './patterns.ts'
import { symbolsProblem } from './symbols.ts'
import { brushesProblem } from './brushes.ts'
import { freeformProblem } from './freeform.ts'
import { meshProblem } from './mesh.ts'
import { clampCornerRadius } from '../geom/shapeGeometry.ts'

export type ValidationCode =
  | 'duplicate-id'
  | 'absent-node'
  | 'absent-parent'
  | 'invalid-parent'
  | 'cycle'
  | 'invalid-index'
  | 'non-finite'
  | 'non-positive-size'
  | 'unsupported-version'
  /** The node, or an ancestor of it, is locked (issue #20; replaces the #18 wart). */
  | 'locked'
  /** An asset record is missing, disallowed, or still referenced (issue #17). */
  | 'invalid-asset'
  /** A document or subtree exceeds the supported nesting depth (Phase 9.3). */
  | 'depth-limit'

export type ValidationIssue = { code: ValidationCode; message: string; nodeId?: NodeId }

export type ValidationResult = { ok: true } | { ok: false; issue: ValidationIssue }

const ok: ValidationResult = { ok: true }

/** Deep nesting is a correctness and stack-safety limit, not a UI preference. */
export const MAX_DOCUMENT_DEPTH = 256

export function fail(code: ValidationCode, message: string, nodeId?: NodeId): ValidationResult {
  return { ok: false, issue: nodeId === undefined ? { code, message } : { code, message, nodeId } }
}

/** Finite, non-negative geometry. NaN/Infinity silently corrupts caches. */
export function validTransform(node: LayerNode): boolean {
  const transform = node.transform as LayerNode['transform'] | undefined
  if (transform === null || typeof transform !== 'object') return false
  const { x, y, rotation, scaleX, scaleY } = transform
  return [x, y, rotation, scaleX, scaleY].every((value) => Number.isFinite(value))
}

/**
 * Shape parameters that live in the file. Returns `null` when the node is fine, so the tree walk
 * stays readable. Only the kinds that carry parameters beyond a box are checked.
 */
export function validateShapeGeometry(node: LayerNode): ValidationResult | null {
  if (node.type === 'rect' && node.cornerRadius !== 0) {
    if (!Number.isFinite(node.cornerRadius) || node.cornerRadius < 0) {
      return fail('non-finite', `Rect ${node.id} has an out-of-range corner radius.`, node.id)
    }
    if (node.cornerRadius > clampCornerRadius(node.width, node.height, node.cornerRadius)) {
      return fail(
        'invalid-index',
        `Rect ${node.id} has a corner radius larger than half its shorter side.`,
        node.id,
      )
    }
  }
  if (!isGroup(node)) {
    const align = node.style.stroke?.align
    if (align !== undefined && align !== 'center' && align !== 'inside' && align !== 'outside') {
      return fail('invalid-index', `Node ${node.id} has an unsupported stroke alignment.`, node.id)
    }
    const mode = node.style.blendMode
    if (mode !== undefined && !BLEND_MODES.includes(mode)) {
      return fail('invalid-index', `Node ${node.id} has an unsupported blend mode.`, node.id)
    }
    const target = node.style.gradientTarget
    if (target !== undefined && target !== 'fill' && target !== 'stroke' && target !== 'both') {
      return fail('invalid-index', `Node ${node.id} has an unsupported gradient target.`, node.id)
    }
    const gradient = node.style.gradient ?? null
    if (gradient !== null) {
      const problem = gradientProblem(gradient)
      if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
    }
  }
  if (!isGroup(node)) {
    if (node.style.fillOpacity !== undefined && (!Number.isFinite(node.style.fillOpacity) || node.style.fillOpacity < 0 || node.style.fillOpacity > 1)) {
      return fail('non-finite', `Node ${node.id} has a fill opacity outside 0..1.`, node.id)
    }
    const stroke = node.style.stroke
    if (stroke !== null) {
      if (!Number.isFinite(stroke.width) || stroke.width < 0 || stroke.width > 1000) {
        return fail('non-finite', `Node ${node.id} has an unusable stroke width.`, node.id)
      }
      const problem = strokeStyleProblem(stroke)
      if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
    }
    const fills = node.style.fills
    if (fills !== undefined) {
      if (!Array.isArray(fills) || fills.length === 0 || fills.length > 8) {
        return fail('invalid-index', `Node ${node.id} has an unusable fill stack.`, node.id)
      }
      for (const layer of fills) {
        if (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1) {
          return fail('non-finite', `Node ${node.id} has a fill opacity outside 0..1.`, node.id)
        }
        if (layer.blendMode !== undefined && !BLEND_MODES.includes(layer.blendMode)) {
          return fail('invalid-index', `Node ${node.id} has an unsupported fill blend mode.`, node.id)
        }
        if (layer.gradient !== undefined) {
          const problem = gradientProblem(layer.gradient)
          if (problem !== null) return fail(problem.code, `Node ${node.id} fill layer: ${problem.message}`, node.id)
        }
      }
    }
    const strokes = node.style.strokes
    if (strokes !== undefined) {      if (!Array.isArray(strokes) || strokes.length === 0 || strokes.length > 8) {
        return fail('invalid-index', `Node ${node.id} has an unusable stroke stack.`, node.id)
      }
      for (const layer of strokes) {
        if (!Number.isFinite(layer.width) || layer.width < 0 || layer.width > 1000) {
          return fail('non-finite', `Node ${node.id} has a stroke layer width outside 0..1000.`, node.id)
        }
        if (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1) {
          return fail('non-finite', `Node ${node.id} has a stroke layer opacity outside 0..1.`, node.id)
        }
        const problem = strokeStyleProblem(layer)
        if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
        if (layer.gradient !== undefined) {
          const gradientIssue = gradientProblem(layer.gradient)
          if (gradientIssue !== null) {
            return fail(gradientIssue.code, `Node ${node.id} stroke layer: ${gradientIssue.message}`, node.id)
          }
        }
      }
    }
    const effects = node.style.effects
    if (effects !== undefined) {
      if (isText(node) || isImage(node) || node.type === 'line') {
        return fail('invalid-parent', `Node ${node.id} carries effects the renderer cannot apply.`, node.id)
      }
      const problem = effectsProblem(effects)
      if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
    }
  }
  if (node.type === 'path') {
    if (node.fillRule !== 'nonzero' && node.fillRule !== 'evenodd') {
      return fail('invalid-index', `Path ${node.id} has an unsupported fill rule.`, node.id)
    }
    const minimum = node.closed ? 3 : 2
    if (!Array.isArray(node.anchors) || node.anchors.length < minimum) {
      return fail('invalid-index', `Path ${node.id} needs at least ${minimum} anchors.`, node.id)
    }
    if (node.anchors.length > 10000) {
      return fail('invalid-index', `Path ${node.id} has too many anchors.`, node.id)
    }
    for (const anchor of node.anchors) {
      const numbers = [anchor.x, anchor.y, anchor.inX, anchor.inY, anchor.outX, anchor.outY]
      if (!numbers.every((value) => Number.isFinite(value))) {
        return fail('non-finite', `Path ${node.id} has a non-finite anchor.`, node.id)
      }
      if (Math.hypot(anchor.inX, anchor.inY) > 100000 || Math.hypot(anchor.outX, anchor.outY) > 100000) {
        return fail('invalid-index', `Path ${node.id} has an unusable handle length.`, node.id)
      }
    }
    const contours = [node.anchors, ...(node.subpaths ?? [])]
    if (contours.length > 64) return fail('invalid-index', `Path ${node.id} has too many contours.`, node.id)
    for (const contour of node.subpaths ?? []) {
      if (!Array.isArray(contour) || contour.length < 2) {
        return fail('invalid-index', `Path ${node.id} has a contour with fewer than two anchors.`, node.id)
      }
      for (const anchor of contour) {
        if (![anchor.x, anchor.y, anchor.inX, anchor.inY, anchor.outX, anchor.outY].every((value) => Number.isFinite(value))) {
          return fail('non-finite', `Path ${node.id} has a non-finite contour anchor.`, node.id)
        }
      }
    }
  }
  if (node.type === 'line' && node.from !== 'top-left' && node.from !== 'top-right') {
    return fail('invalid-index', `Line ${node.id} has an unsupported start corner.`, node.id)
  }
  if (node.type === 'polygon' && (!Number.isInteger(node.sides) || node.sides < 3 || node.sides > 60)) {
    return fail('invalid-index', `Polygon ${node.id} has ${String(node.sides)} sides; expected 3 to 60.`, node.id)
  }
  if (node.type === 'star') {
    if (!Number.isInteger(node.points) || node.points < 3 || node.points > 60) {
      return fail('invalid-index', `Star ${node.id} has ${String(node.points)} points; expected 3 to 60.`, node.id)
    }
    if (!Number.isFinite(node.innerRadius) || node.innerRadius < 0.05 || node.innerRadius > 0.95) {
      return fail('non-finite', `Star ${node.id} has an out-of-range inner radius.`, node.id)
    }
  }
  if (node.type === 'arc') {
    if (!Number.isFinite(node.startAngle) || !Number.isFinite(node.sweepAngle)) {
      return fail('non-finite', `Arc ${node.id} has a non-finite angle.`, node.id)
    }
    if (node.sweepAngle === 0 || Math.abs(node.sweepAngle) > 360) {
      return fail('invalid-index', `Arc ${node.id} has an out-of-range sweep; expected -360 to 360.`, node.id)
    }
  }
  return null
}

/** Full-tree validation: ids, parents, cycles, geometry, and version. */
export function validateDocument(document: Document): ValidationResult {
  if (!SUPPORTED_FORMAT_VERSION_LIST.includes(document.formatVersion)) {
    return fail(
      'unsupported-version',
      `Unsupported document format version ${document.formatVersion}; expected one of ${SUPPORTED_FORMAT_VERSION_LIST.join(', ')}.`,
    )
  }
  const artboardIds = new Set<string>()
  for (const artboard of document.artboards) {
    if (artboardIds.has(artboard.id)) return fail('duplicate-id', `Duplicate artboard id ${artboard.id}.`)
    artboardIds.add(artboard.id)
    if (!Number.isFinite(artboard.width) || !Number.isFinite(artboard.height) || artboard.width <= 0 || artboard.height <= 0) {
      return fail('non-positive-size', `Artboard ${artboard.id} has a non-positive size.`)
    }
    if (artboard.name.trim().length === 0) return fail('invalid-index', `Artboard ${artboard.id} has no name.`)
    if ((artboard.x !== undefined && !Number.isFinite(artboard.x)) || (artboard.y !== undefined && !Number.isFinite(artboard.y))) {
      return fail('non-finite', `Artboard ${artboard.id} has a non-finite position.`)
    }
  }
  const guideIds = new Set<string>()
  for (const guide of document.guides ?? []) {
    if (guideIds.has(guide.id)) return fail('duplicate-id', `Duplicate guide id ${guide.id}.`)
    guideIds.add(guide.id)
    if (guide.axis !== 'x' && guide.axis !== 'y') return fail('invalid-index', `Guide ${guide.id} has an unknown axis.`)
    if (!Number.isFinite(guide.position)) return fail('non-finite', `Guide ${guide.id} has a non-finite position.`)
  }
  const swatchIds = new Set<string>()
  for (const swatch of document.swatches ?? []) {
    if (swatchIds.has(swatch.id)) return fail('duplicate-id', `Duplicate swatch id ${swatch.id}.`)
    swatchIds.add(swatch.id)
    if (swatch.name.trim().length === 0) return fail('invalid-index', `Swatch ${swatch.id} has no name.`)
    if (!/^#[0-9a-fA-F]{6}$/.test(swatch.color)) return fail('invalid-index', `Swatch ${swatch.id} has an unusable colour.`)
    if (swatch.cmyk !== undefined) {
      const { c, m, y, k } = swatch.cmyk
      if (![c, m, y, k].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) {
        return fail('non-finite', `Swatch ${swatch.id} has CMYK components outside 0..100.`)
      }
    }
  }
  const seen = new Set<NodeId>()
  const patternList = document.patterns ?? []
  const patternIssue = patternsProblem(patternList)
  if (patternIssue !== null) return fail(patternIssue.code, patternIssue.message)
  const patternIds = new Set(patternList.map((pattern) => pattern.id))
  const symbolList = document.symbols ?? []
  const symbolIssue = symbolsProblem(symbolList)
  if (symbolIssue !== null) return fail(symbolIssue.code, symbolIssue.message)
  const symbolIds = new Set(symbolList.map((symbol) => symbol.id))
  const brushList = document.brushes ?? []
  const brushIssue = brushesProblem(brushList)
  if (brushIssue !== null) return fail(brushIssue.code, brushIssue.message)
  const brushIds = new Set(brushList.map((brush) => brush.id))
  const walk = (node: LayerNode, ancestry: Set<NodeId>, depth: number): ValidationResult => {
    if (depth > MAX_DOCUMENT_DEPTH) {
      return fail('depth-limit', `Node ${node.id} is nested deeper than ${MAX_DOCUMENT_DEPTH} levels.`, node.id)
    }
    if (seen.has(node.id)) return fail('duplicate-id', `Duplicate node id ${node.id}.`, node.id)
    seen.add(node.id)
    if (ancestry.has(node.id)) return fail('cycle', `Node ${node.id} is its own ancestor.`, node.id)
    if (!validTransform(node)) return fail('non-finite', `Node ${node.id} has non-finite transform.`, node.id)
    if (!isGroup(node)) {
      if (!Number.isFinite(node.width) || !Number.isFinite(node.height)) {
        return fail('non-finite', `Node ${node.id} has non-finite size.`, node.id)
      }
      if (node.width <= 0 || node.height <= 0) {
        return fail('non-positive-size', `Node ${node.id} has a non-positive size.`, node.id)
      }
      // Text carries its own metrics (issue #16); a corrupt font size or leading would break
      // measurement, so document boundaries check them too.
      if (isText(node)) {
    if (node.textType !== undefined && node.textType !== 'point' && node.textType !== 'area') {
      return fail('invalid-index', `Text ${node.id} has an unknown text type.`, node.id)
    }
    if (node.textPath !== undefined) {
      if (node.threadStory !== undefined && (typeof node.threadStory !== 'string' || node.threadStory.length > 100_000)) {
        return fail('invalid-index', `Text ${node.id} has an unusable thread story.`, node.id)
      }
      if (node.orientation !== undefined && node.orientation !== 'horizontal' && node.orientation !== 'vertical') {
      return fail('invalid-index', `Text ${node.id} has an unknown orientation.`, node.id)
    }
    if (node.threadNextId !== undefined && typeof node.threadNextId !== 'string') {
        return fail('invalid-index', `Text ${node.id} has an unusable thread link.`, node.id)
      }
      if (!Array.isArray(node.textPath.anchors) || node.textPath.anchors.length < 2) {
        return fail('invalid-index', `Text ${node.id} has a text path with fewer than two anchors.`, node.id)
      }
      for (const anchor of node.textPath.anchors) {
        if (![anchor.x, anchor.y, anchor.inX, anchor.inY, anchor.outX, anchor.outY].every((value) => Number.isFinite(value))) {
          return fail('non-finite', `Text ${node.id} has a non-finite text-path anchor.`, node.id)
        }
      }
    }
        if (!Number.isFinite(node.fontSize) || node.fontSize <= 0 || node.fontSize > 1000) {
          return fail('non-finite', `Text node ${node.id} has an out-of-range font size.`, node.id)
        }
        if (!Number.isFinite(node.lineHeight) || node.lineHeight <= 0) {
          return fail('non-finite', `Text node ${node.id} has an out-of-range line height.`, node.id)
        }
        if (node.align !== 'left' && node.align !== 'center' && node.align !== 'right') {
          return fail('invalid-index', `Text node ${node.id} has an unsupported alignment.`, node.id)
        }
        if (node.fontFamily.trim().length === 0) {
          return fail('invalid-index', `Text node ${node.id} has no font family.`, node.id)
        }
        if (node.text.length > MAX_TEXT_LENGTH) {
          return fail('invalid-index', `Text node ${node.id} is longer than ${MAX_TEXT_LENGTH} characters.`, node.id)
        }
      }
      // An image must point at an asset the document carries, so a broken file reference
      // fails at the boundary instead of drawing nothing (issue #17).
      if (isImage(node)) {
        if (node.assetId.trim().length === 0) {
          return fail('invalid-asset', `Image ${node.id} has no asset reference.`, node.id)
        }
        if (!document.assets.some((asset) => asset.id === node.assetId)) {
          return fail('invalid-asset', `Image ${node.id} references missing asset ${node.assetId}.`, node.id)
        }
        const crop = node.crop
        if (
          ![crop.x, crop.y, crop.width, crop.height].every(Number.isFinite) ||
          crop.x < 0 || crop.y < 0 || crop.width <= 0 || crop.height <= 0 ||
          crop.x + crop.width > 1 || crop.y + crop.height > 1
        ) {
          return fail('invalid-asset', `Image ${node.id} has an invalid crop rectangle.`, node.id)
        }
        if (node.maskAssetId !== null && !document.assets.some((asset) => asset.id === node.maskAssetId)) {
          return fail('invalid-asset', `Image ${node.id} references missing mask ${node.maskAssetId}.`, node.id)
        }
      }
      // Shape parameters are part of the file: a polygon without valid sides, or an arc with a
      // non-finite sweep, would corrupt geometry at draw time, so they are checked here.
      const geometry = validateShapeGeometry(node)
      if (geometry !== null) return geometry
      if (node.style.patternId !== undefined) {
        if (node.type === 'line' || node.type === 'text' || node.type === 'image') {
          return fail('invalid-parent', `Node ${node.id} cannot be pattern-filled.`, node.id)
        }
        if (!patternIds.has(node.style.patternId)) {
          return fail('invalid-index', `Node ${node.id} points at absent pattern ${node.style.patternId}.`, node.id)
        }
      }
      if (node.style.brushId !== undefined) {
        if (node.type === 'text' || node.type === 'image') {
          return fail('invalid-parent', `Node ${node.id} cannot use an art brush.`, node.id)
        }
        if (!brushIds.has(node.style.brushId)) {
          return fail('invalid-index', `Node ${node.id} points at absent brush ${node.style.brushId}.`, node.id)
        }
      }
      if (node.style.freeform !== undefined) {
        if (node.type === 'line' || node.type === 'text' || node.type === 'image') {
          return fail('invalid-parent', `Node ${node.id} cannot use a freeform gradient.`, node.id)
        }
        const problem = freeformProblem(node.style.freeform)
        if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
      }
      if (node.style.mesh !== undefined) {
        if (node.type === 'line' || node.type === 'text' || node.type === 'image') {
          return fail('invalid-parent', `Node ${node.id} cannot use a mesh gradient.`, node.id)
        }
        const problem = meshProblem(node.style.mesh)
        if (problem !== null) return fail(problem.code, `Node ${node.id}: ${problem.message}`, node.id)
      }
      return ok
    }
    if (node.clipChildId !== undefined && node.clipChildId !== null) {
      if (!node.children.some((child) => child.id === node.clipChildId)) {
        return fail('invalid-parent', `Group ${node.id} clips to ${node.clipChildId}, which is not its child.`, node.id)
      }
    }
    if (node.maskChildId !== undefined && node.maskChildId !== null) {
      const maskChild = node.children.find((child) => child.id === node.maskChildId)
      if (maskChild === undefined) {
        return fail('invalid-parent', `Group ${node.id} masks to ${node.maskChildId}, which is not its child.`, node.id)
      }
      if (isGroup(maskChild)) {
        return fail('invalid-parent', `Group ${node.id} masks to a group; an opacity mask needs a leaf.`, node.id)
      }
      if (!isShape(maskChild) || maskChild.type === 'line') {
        return fail('invalid-parent', `Group ${node.id} masks to a non-vector leaf; an opacity mask needs a filled shape.`, node.id)
      }
    }
    if (node.maskInverted !== undefined && typeof node.maskInverted !== 'boolean') {
      return fail('invalid-index', `Group ${node.id} has a non-boolean mask inversion.`, node.id)
    }
    if (node.opacity !== undefined && (!Number.isFinite(node.opacity) || node.opacity < 0 || node.opacity > 1)) {
      return fail('non-finite', `Group ${node.id} has an opacity outside 0..1.`, node.id)
    }
    if (node.blendMode !== undefined && !BLEND_MODES.includes(node.blendMode)) {
      return fail('invalid-index', `Group ${node.id} has an unsupported blend mode.`, node.id)
    }
    if (node.isolated !== undefined && typeof node.isolated !== 'boolean') {
      return fail('invalid-index', `Group ${node.id} has a non-boolean isolate flag.`, node.id)
    }
    if (node.knockout !== undefined && typeof node.knockout !== 'boolean') {
      return fail('invalid-index', `Group ${node.id} has a non-boolean knockout flag.`, node.id)
    }
    if (node.knockout === true && node.children.some((child) => !isShape(child))) {
      return fail('invalid-parent', `Group ${node.id} is a knockout group with non-vector children.`, node.id)
    }
    if (node.symbolId !== undefined) {
      if (typeof node.symbolId !== 'string' || !symbolIds.has(node.symbolId)) {
        return fail('invalid-index', `Group ${node.id} points at absent symbol ${String(node.symbolId)}.`, node.id)
      }
    }
    const next = new Set(ancestry)
    next.add(node.id)
    for (const child of node.children) {
      const childResult = walk(child, next, depth + 1)
      if (!childResult.ok) return childResult
    }
    return ok
  }
  return walk(document.root, new Set(), 0)
}

/** Checks a destination parent and index without mutating anything. */
export function validateDestination(
  document: Document,
  parentId: NodeId,
  index: number,
  moving: NodeId[] = [],
): ValidationResult {
  const parent = findNode(document, parentId)
  if (parent === null) return fail('absent-parent', `Parent ${parentId} does not exist.`, parentId)
  if (!isGroup(parent)) return fail('invalid-parent', `Parent ${parentId} is not a group.`, parentId)
  if (parent.knockout === true) {
    for (const nodeId of moving) {
      const target = findNode(document, nodeId)
      if (target !== null && !isShape(target)) {
        return fail('invalid-parent', `Group ${parentId} is a knockout group and accepts only vector shapes.`, nodeId)
      }
    }
  }
  if (!Number.isInteger(index) || index < 0 || index > parent.children.length) {
    return fail('invalid-index', `Index ${index} is outside ${parentId}'s children.`, parentId)
  }
  for (const nodeId of moving) {
    if (nodeId === parentId) return fail('cycle', `Cannot move ${nodeId} into itself.`, nodeId)
    const target = findNode(document, nodeId)
    if (target !== null && isGroup(target) && findWithin(target, parentId) !== null) {
      return fail('cycle', `Cannot move ${parentId} into its own descendant ${nodeId}.`, nodeId)
    }
  }
  return ok
}

/** Rejects a remove that would take the document root with it. */
export function validateRemovable(document: Document, nodeIds: NodeId[]): ValidationResult {
  for (const nodeId of nodeIds) {
    if (nodeId === document.root.id) {
      return fail('invalid-parent', 'The document root cannot be removed.', nodeId)
    }
    if (findNode(document, nodeId) === null) {
      return fail('absent-node', `Node ${nodeId} does not exist.`, nodeId)
    }
    if (findParent(document, nodeId) === null) {
      return fail('absent-parent', `Node ${nodeId} has no parent.`, nodeId)
    }
  }
  return ok
}

export function asGroup(node: LayerNode | null): GroupNode | null {
  return node !== null && isGroup(node) ? node : null
}
