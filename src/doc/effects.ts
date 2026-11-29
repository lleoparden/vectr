/**
 * Effect validation, shared by `setEffects` and by document validation (Phase 7.1).
 *
 * The renderer draws shadows and glows in array order beneath the object and applies a blur as an
 * object filter, so the stack holds at most eight effects and at most one blur. A file that breaks
 * those rules is refused at both doors instead of painting something the panel cannot express.
 */

import type { Effect } from './types.ts'

export const MAX_EFFECTS = 8
const HEX = /^#[0-9a-fA-F]{6}$/

export type EffectProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

/** The first reason one effect is unusable, or null. */
export function effectProblem(effect: Effect): EffectProblem | null {
  if (effect.type === 'dropShadow') {
    if (![effect.x, effect.y, effect.blur, effect.opacity].every((value) => Number.isFinite(value))) {
      return { code: 'non-finite', message: 'A shadow needs finite numbers.' }
    }
    if (effect.blur < 0 || effect.blur > 500 || effect.opacity < 0 || effect.opacity > 1) {
      return { code: 'invalid-index', message: 'A shadow is out of range.' }
    }
    if (!HEX.test(effect.color)) return { code: 'invalid-index', message: 'A shadow has an unusable colour.' }
    return null
  }
  if (effect.type === 'blur') {
    if (!Number.isFinite(effect.radius)) return { code: 'non-finite', message: 'A blur needs a finite radius.' }
    if (effect.radius < 0 || effect.radius > 100) {
      return { code: 'invalid-index', message: 'A blur is out of range.' }
    }
    return null
  }
  if (effect.type === 'glow') {
    if (!Number.isFinite(effect.radius) || !Number.isFinite(effect.opacity)) {
      return { code: 'non-finite', message: 'A glow needs finite numbers.' }
    }
    if (effect.radius < 0 || effect.radius > 100 || effect.opacity < 0 || effect.opacity > 1) {
      return { code: 'invalid-index', message: 'A glow is out of range.' }
    }
    if (!HEX.test(effect.color)) return { code: 'invalid-index', message: 'A glow has an unusable colour.' }
    return null
  }
  return { code: 'invalid-index', message: 'Unknown effect.' }
}

/** The first reason an effect stack is unusable, or null. */
export function effectsProblem(effects: Effect[]): EffectProblem | null {
  if (!Array.isArray(effects) || effects.length > MAX_EFFECTS) {
    return { code: 'invalid-index', message: `An effect stack holds at most ${MAX_EFFECTS} effects.` }
  }
  let blurs = 0
  for (const effect of effects) {
    const problem = effectProblem(effect)
    if (problem !== null) return problem
    if (effect.type === 'blur') blurs += 1
    if (blurs > 1) return { code: 'invalid-index', message: 'An object can carry only one blur.' }
  }
  return null
}
