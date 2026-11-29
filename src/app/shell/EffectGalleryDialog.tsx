/**
 * Effect Gallery dialog (Phase 7.3).
 *
 * A small, documented set of presets built from the same shadow/glow/blur effects the Appearance
 * panel edits. Applying one replaces the selected vector shapes' effect stack in one undo entry and
 * closes the dialog so the result is visible.
 */

import { useEffect, useRef } from 'react'

import { applyEffectPreset } from '../actions.ts'
import { EFFECT_PRESETS, type EffectPreset } from '../../doc/effectPresets.ts'
import { Button } from '../ui/components/Button.tsx'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

function summarise(preset: EffectPreset): string {
  return preset.effects
    .map((effect) => (effect.type === 'dropShadow' ? 'Shadow' : effect.type === 'glow' ? 'Glow' : 'Blur'))
    .join(' + ')
}

export function EffectGalleryDialog() {
  const workspace = useWorkspaceState()
  const open = workspace.effectGalleryOpen
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setEffectGalleryOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [open])

  if (!open) return null

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="effect-gallery-title"
        data-effect-gallery="open"
        className="w-[520px] rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="effect-gallery-title" className="text-ui-sm font-semibold text-ink">
          Effect Gallery
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          Presets use the same shadow, glow, and blur effects as Appearance. Applying one replaces the selected
          shapes&apos; effect stack in one undo entry.
        </p>
        <ul data-effect-gallery-list className="mt-3 max-h-80 space-y-1 overflow-auto">
          {EFFECT_PRESETS.map((preset) => (
            <li
              key={preset.id}
              className="flex items-center gap-3 rounded-ui border border-hairline/70 px-2 py-1.5"
            >
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-ui-xs font-medium text-ink">{preset.name}</h3>
                <p className="truncate text-[10px] leading-snug text-ink-faint">
                  {preset.description} · {summarise(preset)}
                </p>
              </div>
              <Button
                variant="panel"
                size="sm"
                label={`Apply ${preset.name}`}
                data={{ 'data-effect-preset': preset.id }}
                onClick={() => applyEffectPreset(preset.id)}
              >
                Apply
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-end">
          <Button ref={closeRef} variant="quiet" size="md" onClick={() => workspaceStore.setEffectGalleryOpen(false)}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
