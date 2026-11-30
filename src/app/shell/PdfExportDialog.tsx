/**
 * PDF export options (Phase 8.3 print marks). Bleed is in millimetres; crop marks are drawn in the
 * bleed margin and the page boxes carry TrimBox/BleedBox.
 */

import { useEffect, useRef, useState } from 'react'

import { exportPdfFile } from '../files/pdfExport.ts'
import { NumberField, ToggleField } from '../ui/components/fields.tsx'
import { Button } from '../ui/components/Button.tsx'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export function PdfExportDialog() {
  const workspace = useWorkspaceState()
  const open = workspace.pdfExportOpen
  const closeRef = useRef<HTMLButtonElement>(null)
  const [bleedMm, setBleedMm] = useState(0)
  const [cropMarks, setCropMarks] = useState(false)
  const [registrationMarks, setRegistrationMarks] = useState(false)
  const [colourBars, setColourBars] = useState(false)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setPdfExportOpen(false)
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
        aria-labelledby="pdf-export-title"
        data-pdf-export="open"
        className="w-[340px] rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="pdf-export-title" className="text-ui-sm font-semibold text-ink">
          Export PDF
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          One-page vector PDF for the active artboard. Bleed enlarges the page and TrimBox; crop marks draw in that
          margin.
        </p>
        <div className="mt-3 flex flex-col gap-1">
          <NumberField
            label="Bleed"
            value={bleedMm}
            min={0}
            max={20}
            step={0.5}
            suffix="mm"
            onChange={setBleedMm}
          />
          <ToggleField label="Crop marks" checked={cropMarks} onChange={setCropMarks} />
          <ToggleField label="Registration marks" checked={registrationMarks} onChange={setRegistrationMarks} />
          <ToggleField label="Colour bar" checked={colourBars} onChange={setColourBars} />
          <p className="text-[10px] leading-4 text-ink-faint">Registration marks and the colour bar need a bleed above 0 mm.</p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="quiet" size="md" onClick={() => workspaceStore.setPdfExportOpen(false)}>
            Cancel
          </Button>
          <Button
            ref={closeRef}
            variant="primary"
            size="md"
            data={{ 'data-pdf-export-apply': 'true' }}
            onClick={() => {
              void exportPdfFile({ bleedMm, cropMarks, registrationMarks, colourBars })
              workspaceStore.setPdfExportOpen(false)
            }}
          >
            Export
          </Button>
        </div>
      </div>
    </div>
  )
}
