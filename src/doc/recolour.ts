/**
 * Recolour Artwork (Phase 7.5).
 *
 * One pure mapping from a style to a recoloured style: fills, strokes, every gradient stop in the
 * fill/stroke stacks, and shadow/glow colours. Pattern swatches are document data shared by many
 * objects, so a pattern-filled object is left alone rather than silently recolouring every use.
 */

import { recolourHex, type RecolourShift } from '../geom/color.ts'
import type { Effect, FillGradient, Style } from './types.ts'

export type { RecolourShift }

export const IDENTITY_SHIFT: RecolourShift = { hue: 0, saturation: 100, lightness: 0 }

export function isIdentityShift(shift: RecolourShift): boolean {
  return shift.hue === 0 && shift.saturation === 100 && shift.lightness === 0
}

function gradientFor(gradient: FillGradient, shift: RecolourShift): FillGradient {
  return {
    ...gradient,
    stops: gradient.stops.map((stop) => ({ ...stop, color: recolourHex(stop.color, shift) })),
  }
}

function effectFor(effect: Effect, shift: RecolourShift): Effect {
  return effect.type === 'blur' ? { ...effect } : { ...effect, color: recolourHex(effect.color, shift) }
}

export function recolourStyle(style: Style, shift: RecolourShift): Style {
  if (style.patternId !== undefined) return style
  const next: Style = {
    ...style,
    fill: recolourHex(style.fill, shift),
  }
  if (style.stroke !== null) {
    next.stroke = { ...style.stroke, color: recolourHex(style.stroke.color, shift) }
  }
  if (style.gradient !== undefined && style.gradient !== null) next.gradient = gradientFor(style.gradient, shift)
  if (style.fills !== undefined) {
    next.fills = style.fills.map((layer) => ({
      ...layer,
      color: recolourHex(layer.color, shift),
      ...(layer.gradient === undefined ? {} : { gradient: gradientFor(layer.gradient, shift) }),
    }))
  }
  if (style.strokes !== undefined) {
    next.strokes = style.strokes.map((layer) => ({
      ...layer,
      color: recolourHex(layer.color, shift),
      ...(layer.gradient === undefined ? {} : { gradient: gradientFor(layer.gradient, shift) }),
    }))
  }
  if (style.effects !== undefined) {
    next.effects = style.effects.map((effect) => effectFor(effect, shift))
  }
  return next
}
