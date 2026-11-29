/**
 * Gradient validation, shared by the single style gradient and by every per-layer gradient in an
 * appearance stack (Phase 7.1).
 *
 * A gradient the renderer cannot build is a document that opens but paints nothing, so the command
 * that accepts it and the validator that opens a file use this one definition.
 */

import type { FillGradient } from './types.ts'

export type GradientProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

const HEX = /^#[0-9a-fA-F]{6}$/

/** The first reason a gradient is unusable, or null when it is valid. */
export function gradientProblem(gradient: FillGradient): GradientProblem | null {
  if (gradient.type !== 'linear' && gradient.type !== 'radial') {
    return { code: 'invalid-index', message: 'Unsupported gradient type.' }
  }
  if (!Array.isArray(gradient.stops) || gradient.stops.length < 2 || gradient.stops.length > 8) {
    return { code: 'invalid-index', message: 'A gradient needs two to eight stops.' }
  }
  for (const stop of gradient.stops) {
    if (!Number.isFinite(stop.offset) || stop.offset < 0 || stop.offset > 1) {
      return { code: 'non-finite', message: 'A gradient stop is outside 0..1.' }
    }
    if (!HEX.test(stop.color)) {
      return { code: 'invalid-index', message: 'A gradient stop has an unusable colour.' }
    }
  }
  if (![gradient.from.x, gradient.from.y, gradient.to.x, gradient.to.y].every((value) => Number.isFinite(value))) {
    return { code: 'non-finite', message: 'A gradient has non-finite endpoints.' }
  }
  if (gradient.from.x === gradient.to.x && gradient.from.y === gradient.to.y) {
    return { code: 'invalid-index', message: 'A gradient has identical endpoints.' }
  }
  if (gradient.type === 'radial') {
    const radius = Math.hypot(gradient.to.x - gradient.from.x, gradient.to.y - gradient.from.y)
    if (!(radius > 0)) return { code: 'invalid-index', message: 'A radial gradient has no radius.' }
  }
  return null
}
