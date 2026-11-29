/**
 * The line style a stroke carries, shared by the single `Stroke` and every `StrokeLayer` in a stack
 * (Phase 7.1).
 *
 * One definition of what a cap, join, dash pattern, or alignment may be, so the command that accepts
 * an edit and the validator that opens a file cannot disagree about it.
 */

import { BLEND_MODES, type BlendMode, type StrokeAlign, type StrokeCap, type StrokeJoin } from './types.ts'

export const STROKE_CAPS: readonly StrokeCap[] = ['butt', 'round', 'square']
export const STROKE_JOINS: readonly StrokeJoin[] = ['miter', 'round', 'bevel']
export const STROKE_ALIGNS: readonly StrokeAlign[] = ['center', 'inside', 'outside']

/** The parts of a stroke both the single stroke and a layer share. */
export type StrokeStyle = {
  cap?: StrokeCap
  join?: StrokeJoin
  dash?: number[]
  align?: StrokeAlign
  blendMode?: BlendMode
}

export type StrokeProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

/**
 * Returns the first reason a line style is unusable, or null when it is valid. Dash entries are
 * lengths, so zero or a negative entry is refused rather than silently dropped: a pattern the
 * renderer cannot draw should not reach the document.
 */
export function strokeStyleProblem(stroke: StrokeStyle): StrokeProblem | null {
  if (stroke.cap !== undefined && !STROKE_CAPS.includes(stroke.cap)) {
    return { code: 'invalid-index', message: `Unsupported stroke cap ${String(stroke.cap)}.` }
  }
  if (stroke.join !== undefined && !STROKE_JOINS.includes(stroke.join)) {
    return { code: 'invalid-index', message: `Unsupported stroke join ${String(stroke.join)}.` }
  }
  if (stroke.align !== undefined && !STROKE_ALIGNS.includes(stroke.align)) {
    return { code: 'invalid-index', message: `Unsupported stroke alignment ${String(stroke.align)}.` }
  }
  if (stroke.blendMode !== undefined && !BLEND_MODES.includes(stroke.blendMode)) {
    return { code: 'invalid-index', message: `Unsupported blend mode ${String(stroke.blendMode)}.` }
  }
  if (stroke.dash !== undefined) {
    if (!Array.isArray(stroke.dash)) {
      return { code: 'invalid-index', message: 'A dash pattern must be a list of lengths.' }
    }
    if (stroke.dash.length > 8) {
      return { code: 'invalid-index', message: 'A dash pattern holds at most eight entries.' }
    }
    if (!stroke.dash.every((value) => Number.isFinite(value) && value > 0 && value <= 1000)) {
      return { code: 'non-finite', message: 'A dash pattern needs positive, finite lengths up to 1000.' }
    }
  }
  return null
}
