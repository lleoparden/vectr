/**
 * Art brushes (Phase 7.4).
 *
 * A brush stores one vector shape as local-space artwork; applying it stamps that artwork along a
 * stroke path. Keeping the art a single leaf keeps the renderer's stamp path small and testable, and
 * the brush command normalises its transform so placement is path-relative.
 */

import { isShape } from './types.ts'
import type { ArtBrush, Document, LayerNode } from './types.ts'

export const MAX_BRUSHES = 64

export type BrushProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

export function brushProblem(brush: ArtBrush): BrushProblem | null {
  if (typeof brush.id !== 'string' || brush.id.length === 0) {
    return { code: 'invalid-index', message: 'A brush needs an id.' }
  }
  if (typeof brush.name !== 'string' || brush.name.trim().length === 0 || brush.name.length > 128) {
    return { code: 'invalid-index', message: 'A brush needs a name of 1..128 characters.' }
  }
  if (brush.art === null || typeof brush.art !== 'object' || !isShape(brush.art)) {
    return { code: 'invalid-index', message: `Brush ${brush.id} needs one vector-shape artwork.` }
  }
  if (!(brush.art.width > 0) || !(brush.art.height > 0)) {
    return { code: 'non-finite', message: `Brush ${brush.id} has unusable artwork size.` }
  }
  return null
}

export function brushesProblem(brushes: ArtBrush[]): BrushProblem | null {
  if (!Array.isArray(brushes) || brushes.length > MAX_BRUSHES) {
    return { code: 'invalid-index', message: `A document holds at most ${MAX_BRUSHES} brushes.` }
  }
  const ids = new Set<string>()
  for (const brush of brushes) {
    const problem = brushProblem(brush)
    if (problem !== null) return problem
    if (ids.has(brush.id)) return { code: 'invalid-index', message: `Duplicate brush id ${brush.id}.` }
    ids.add(brush.id)
  }
  return null
}

export function countBrushUses(document: Document, brushId: string): number {
  let count = 0
  const walk = (node: LayerNode) => {
    if (node.type === 'group') {
      for (const child of node.children) walk(child)
    } else if (node.style.brushId === brushId) {
      count += 1
    }
  }
  walk(document.root)
  return count
}
