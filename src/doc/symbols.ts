/**
 * Symbol definitions and instances (Phase 7.4).
 *
 * A symbol stores reusable artwork in the document; an instance is a real group carrying
 * `symbolId` and a fresh-id snapshot of that art. Keeping the instance a normal group means the
 * existing renderer, hit testing, layers, transforms, and undo work unchanged, while the document
 * still knows which groups are instances.
 */

import { duplicateSubtree, newId } from './document.ts'
import type { Document, GroupNode, LayerNode, SymbolDefinition } from './types.ts'

export const MAX_SYMBOLS = 64

export type SymbolProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

export function symbolProblem(symbol: SymbolDefinition): SymbolProblem | null {
  if (typeof symbol.id !== 'string' || symbol.id.length === 0) {
    return { code: 'invalid-index', message: 'A symbol needs an id.' }
  }
  if (typeof symbol.name !== 'string' || symbol.name.trim().length === 0 || symbol.name.length > 128) {
    return { code: 'invalid-index', message: 'A symbol needs a name of 1..128 characters.' }
  }
  if (symbol.art === null || typeof symbol.art !== 'object' || symbol.art.type !== 'group') {
    return { code: 'invalid-index', message: `Symbol ${symbol.id} has no group artwork.` }
  }
  if (!Array.isArray(symbol.art.children)) {
    return { code: 'invalid-index', message: `Symbol ${symbol.id} has unusable artwork.` }
  }
  return null
}

export function symbolsProblem(symbols: SymbolDefinition[]): SymbolProblem | null {
  if (!Array.isArray(symbols) || symbols.length > MAX_SYMBOLS) {
    return { code: 'invalid-index', message: `A document holds at most ${MAX_SYMBOLS} symbols.` }
  }
  const ids = new Set<string>()
  for (const symbol of symbols) {
    const problem = symbolProblem(symbol)
    if (problem !== null) return problem
    if (ids.has(symbol.id)) return { code: 'invalid-index', message: `Duplicate symbol id ${symbol.id}.` }
    ids.add(symbol.id)
  }
  return null
}

/** How many groups in the document are instances of one symbol. */
export function countSymbolInstances(document: Document, symbolId: string): number {
  let count = 0
  const walk = (node: LayerNode) => {
    if (node.type === 'group') {
      if (node.symbolId === symbolId) count += 1
      for (const child of node.children) walk(child)
    }
  }
  walk(document.root)
  return count
}

/**
 * A new instance group with fresh child ids. The definition art is cloned, never referenced, so
 * editing one instance cannot mutate another or the definition.
 */
export function createSymbolInstance(
  symbol: SymbolDefinition,
  x: number,
  y: number,
): GroupNode {
  const transform = symbol.art.transform
  const identity =
    transform.x === 0 &&
    transform.y === 0 &&
    transform.rotation === 0 &&
    transform.scaleX === 1 &&
    transform.scaleY === 1
  return {
    id: newId('group'),
    type: 'group',
    name: symbol.name,
    transform: { x, y, rotation: 0, scaleX: 1, scaleY: 1 },
    locked: false,
    hidden: false,
    // A transformed definition keeps its own group as the snapshot wrapper, so rotation and scale
    // survive placement; an identity definition exposes the children directly.
    children: identity
      ? symbol.art.children.map((child) => duplicateSubtree(child))
      : [duplicateSubtree(symbol.art)],
    symbolId: symbol.id,
  }
}
