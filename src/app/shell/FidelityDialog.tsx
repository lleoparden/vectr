/**
 * File Fidelity dialog (Phase 8). Reads the current document against SVG, PDF, and AI export and
 * names exactly what is exact, approximated, and omitted for the features in use.
 */

import { useEffect, useRef } from 'react'

import { fidelityReports } from '../../file/fidelity.ts'
import { Button } from '../ui/components/Button.tsx'
import { useEditorState } from '../../state/useEditorState.ts'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export function FidelityDialog() {
  const workspace = useWorkspaceState()
  const editor = useEditorState()
  const open = workspace.fidelityOpen
  const closeRef = useRef<HTMLButtonElement>(null)
  const reports = open ? fidelityReports(editor.document) : []

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setFidelityOpen(false)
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
        aria-labelledby="fidelity-title"
        data-fidelity-dialog="open"
        className="max-h-[86vh] w-[720px] overflow-y-auto rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="fidelity-title" className="text-ui-sm font-semibold text-ink">
          File Fidelity
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          What this document will preserve in each export format. The same matrix is published in the project docs;
          missing features are stated, not silently dropped.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {reports.map((report) => (
            <section key={report.format} className="rounded-ui border border-hairline/70 p-2">
              <h3 className="text-ui-xs font-semibold text-ink">{report.format}</h3>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-ink-faint">Exact</p>
              <ul className="mt-0.5 space-y-0.5 text-[10px] leading-snug text-ink-muted">
                {report.exact.map((entry) => <li key={entry}>{entry}</li>)}
              </ul>
              {report.approximate.length > 0 && (
                <>
                  <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-ink-faint">Approximated</p>
                  <ul className="mt-0.5 space-y-0.5 text-[10px] leading-snug text-ink-muted">
                    {report.approximate.map((entry) => <li key={entry}>{entry}</li>)}
                  </ul>
                </>
              )}
              {report.omitted.length > 0 && (
                <>
                  <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-ink-faint">Omitted</p>
                  <ul className="mt-0.5 space-y-0.5 text-[10px] leading-snug text-ink-muted">
                    {report.omitted.map((entry) => <li key={entry}>{entry}</li>)}
                  </ul>
                </>
              )}
              {report.format === 'AI' && (
                <p className="mt-2 text-[10px] leading-snug text-ink-faint">
                  AI is a PDF page plus Vectr&apos;s manifest; Illustrator does not see native Vectr layers.
                </p>
              )}
            </section>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Button ref={closeRef} variant="quiet" size="md" onClick={() => workspaceStore.setFidelityOpen(false)}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
