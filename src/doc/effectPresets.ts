/**
 * The Effect Gallery (Phase 7.3).
 *
 * The gallery is a small, documented set of presets built from the same typed effects the Appearance
 * panel edits — no second effect model and no unrenderable filter. Applying one replaces the selected
 * shapes' effect stack in a single undo entry, which the dialog states.
 */

import type { Effect } from './types.ts'

export type EffectPreset = {
  id: string
  name: string
  description: string
  effects: Effect[]
}

export const EFFECT_PRESETS: EffectPreset[] = [
  {
    id: 'soft-shadow',
    name: 'Soft Shadow',
    description: 'A gentle lift with a wide, low-opacity shadow.',
    effects: [{ type: 'dropShadow', x: 0, y: 8, blur: 20, color: '#1B1B1F', opacity: 0.3 }],
  },
  {
    id: 'hard-shadow',
    name: 'Hard Shadow',
    description: 'A crisp offset shadow, no blur.',
    effects: [{ type: 'dropShadow', x: 12, y: 12, blur: 0, color: '#1B1B1F', opacity: 0.85 }],
  },
  {
    id: 'lift',
    name: 'Lift',
    description: 'A tight contact shadow under a softer ambient one.',
    effects: [
      { type: 'dropShadow', x: 0, y: 2, blur: 4, color: '#1B1B1F', opacity: 0.35 },
      { type: 'dropShadow', x: 0, y: 14, blur: 28, color: '#1B1B1F', opacity: 0.18 },
    ],
  },
  {
    id: 'outer-glow',
    name: 'Outer Glow',
    description: 'A rose halo around the shape.',
    effects: [{ type: 'glow', radius: 22, color: '#E07C7B', opacity: 0.75 }],
  },
  {
    id: 'neon',
    name: 'Neon',
    description: 'A wide blue halo with a narrow bright edge.',
    effects: [
      { type: 'glow', radius: 30, color: '#4F7CFF', opacity: 0.8 },
      { type: 'glow', radius: 10, color: '#F3EEE8', opacity: 0.5 },
      { type: 'blur', radius: 1 },
    ],
  },
  {
    id: 'dream',
    name: 'Dream',
    description: 'A soft blur with a pale halo.',
    effects: [
      { type: 'blur', radius: 5 },
      { type: 'glow', radius: 16, color: '#F3EEE8', opacity: 0.5 },
    ],
  },
  {
    id: 'depth',
    name: 'Depth',
    description: 'Shadow, glow, and a touch of blur in one look.',
    effects: [
      { type: 'dropShadow', x: 6, y: 10, blur: 22, color: '#1B1B1F', opacity: 0.3 },
      { type: 'glow', radius: 18, color: '#E07C7B', opacity: 0.3 },
      { type: 'blur', radius: 2 },
    ],
  },
]

export function effectPresetById(id: string): EffectPreset | null {
  return EFFECT_PRESETS.find((preset) => preset.id === id) ?? null
}
