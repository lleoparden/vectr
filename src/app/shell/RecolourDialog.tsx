/**
 * Recolour Artwork dialog (Phase 7.5).
 *
 * One hue rotation, saturation multiplier, and lightness offset applied to the selected fills,
 * strokes, gradient stops, and shadow/glow colours in one undo entry. Pattern-filled objects are
 * left alone because a pattern swatch is shared document data.
 */

import { useEffect, useRef, useState } from 'react'

import { recolourSelection } from '../actions.ts'
import { NumberField } from '../ui/components/fields.tsx'
import { Button } from '../ui/components/Button.tsx'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export function RecolourDialog() {
  const workspace = useWorkspaceState()
  const open = workspace.recolourOpen
  const closeRef = useRef<HTMLButtonElement>(null)
  const [hue, setHue] = useState(0)
  const [saturation, setSaturation] = useState(100)
  const [lightness, setLightness] = useState(0)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setRecolourOpen(false)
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
        aria-labelledby="recolour-title"
        data-recolour-dialog="open"
        className="w-[360px] rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="recolour-title" className="text-ui-sm font-semibold text-ink">
          Recolour Artwork
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          Rotates hue, scales saturation, and shifts lightness across the selection&apos;s fills, strokes, gradient
          stops, and shadow/glow colours. Pattern-filled objects are left unchanged; the whole edit is one undo entry.
        </p>
        <div className="mt-3 flex flex-col gap-1">
          <NumberField label="Hue" value={hue} min={-180} max={180} step={1} suffix="deg" onChange={setHue} />
          <NumberField
            label="Saturation"
            value={saturation}
            min={0}
            max={200}
            step={1}
            suffix="%"
            onChange={setSaturation}
          />
          <NumberField
            label="Lightness"
            value={lightness}
            min={-100}
            max={100}
            step={1}
            suffix="%"
            onChange={setLightness}
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="quiet" size="md" onClick={() => workspaceStore.setRecolourOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="quiet"
            size="md"
            onClick={() => {
              setHue(0)
              setSaturation(100)
              setLightness(0)
            }}
          >
            Reset
          </Button>
          <Button
            ref={closeRef}
            variant="primary"
            size="md"
            data={{ 'data-recolour-apply': 'true' }}
            onClick={() => {
              if (recolourSelection({ hue, saturation, lightness })) workspaceStore.setRecolourOpen(false)
            }}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  )
}
