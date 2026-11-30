/**
 * Freeform gradient validation (Phase 7.5).
 *
 * A freeform gradient is 2..16 colour points normalised to the object's box. The renderer samples
 * them with inverse-distance weighting; the document only stores the points.
 */

import type { FreeformStop } from './types.ts'

export const MIN_FREEFORM_STOPS = 2
export const MAX_FREEFORM_STOPS = 16

const HEX = /^#[0-9a-fA-F]{6}$/

export type FreeformProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

export function freeformProblem(stops: FreeformStop[]): FreeformProblem | null {
  if (!Array.isArray(stops) || stops.length < MIN_FREEFORM_STOPS || stops.length > MAX_FREEFORM_STOPS) {
    return {
      code: 'invalid-index',
      message: `A freeform gradient needs ${MIN_FREEFORM_STOPS}..${MAX_FREEFORM_STOPS} points.`,
    }
  }
  for (const stop of stops) {
    if (!Number.isFinite(stop.x) || !Number.isFinite(stop.y) || stop.x < 0 || stop.x > 1 || stop.y < 0 || stop.y > 1) {
      return { code: 'non-finite', message: 'A freeform point must be inside the object box.' }
    }
    if (!HEX.test(stop.color)) return { code: 'invalid-index', message: 'A freeform point needs a hex colour.' }
  }
  return null
}
