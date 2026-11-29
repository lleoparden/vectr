/**
 * Document pattern swatches (Phase 7.4).
 *
 * A pattern is a two-colour tile with one of four built-in motifs. One validator is shared by the
 * pattern commands and by document loading, and pattern fills are resolved by id so the renderer
 * only ever sees a complete definition.
 */

import type { Pattern, PatternMotif } from './types.ts'

export const PATTERN_MOTIFS: readonly PatternMotif[] = ['dots', 'stripes', 'grid', 'checks']
export const MAX_PATTERNS = 64
export const MIN_PATTERN_SCALE = 2
export const MAX_PATTERN_SCALE = 128

export type PatternProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

const HEX = /^#[0-9a-fA-F]{6}$/

export function patternProblem(pattern: Pattern): PatternProblem | null {
  if (typeof pattern.id !== 'string' || pattern.id.length === 0) {
    return { code: 'invalid-index', message: 'A pattern needs an id.' }
  }
  if (typeof pattern.name !== 'string' || pattern.name.trim().length === 0) {
    return { code: 'invalid-index', message: 'A pattern needs a name.' }
  }
  if (!PATTERN_MOTIFS.includes(pattern.motif)) {
    return { code: 'invalid-index', message: `Unsupported pattern motif ${String(pattern.motif)}.` }
  }
  if (!HEX.test(pattern.foreground) || !HEX.test(pattern.background)) {
    return { code: 'invalid-index', message: 'A pattern needs two hex colours.' }
  }
  if (!Number.isFinite(pattern.scale) || pattern.scale < MIN_PATTERN_SCALE || pattern.scale > MAX_PATTERN_SCALE) {
    return { code: 'non-finite', message: `A pattern scale must be between ${MIN_PATTERN_SCALE} and ${MAX_PATTERN_SCALE}.` }
  }
  return null
}

/** The first unusable pattern in a document's list, or null. */
export function patternsProblem(patterns: Pattern[]): PatternProblem | null {
  if (!Array.isArray(patterns) || patterns.length > MAX_PATTERNS) {
    return { code: 'invalid-index', message: `A document holds at most ${MAX_PATTERNS} patterns.` }
  }
  const ids = new Set<string>()
  for (const pattern of patterns) {
    const problem = patternProblem(pattern)
    if (problem !== null) return problem
    if (ids.has(pattern.id)) return { code: 'invalid-index', message: `Duplicate pattern id ${pattern.id}.` }
    ids.add(pattern.id)
  }
  return null
}
