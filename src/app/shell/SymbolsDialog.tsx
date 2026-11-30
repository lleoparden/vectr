/**
 * Symbols dialog (Phase 7.4).
 *
 * A symbol stores reusable artwork; an instance is a group that carries `symbolId` and a fresh
 * snapshot of that art. The dialog creates a symbol from one selected group, places instances at
 * the active artboard's centre, and detaches an instance into an ordinary group.
 */

import { useEffect, useRef, useState } from 'react'

import { createSymbolFromSelection, detachSelectedSymbol, placeSymbolAtCenter, placeSymbolSet } from '../actions.ts'
import { countSymbolInstances } from '../../doc/symbols.ts'
import { findNode } from '../../doc/document.ts'
import { Button } from '../ui/components/Button.tsx'
import { NumberField } from '../ui/components/fields.tsx'
import { useEditorState } from '../../state/useEditorState.ts'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export function SymbolsDialog() {
  const workspace = useWorkspaceState()
  const editor = useEditorState()
  const open = workspace.symbolsOpen
  const closeRef = useRef<HTMLButtonElement>(null)
  const [rows, setRows] = useState(2)
  const [columns, setColumns] = useState(3)
  const [gap, setGap] = useState(20)
  const symbols = editor.document.symbols ?? []
  const selected = editor.selection.length === 1 ? findNode(editor.document, editor.selection[0]) : null
  const canCreate = selected !== null && selected.type === 'group' && selected.symbolId === undefined
  const canDetach = selected !== null && selected.type === 'group' && selected.symbolId !== undefined

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setSymbolsOpen(false)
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
        aria-labelledby="symbols-title"
        data-symbols-dialog="open"
        className="w-[460px] rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="symbols-title" className="text-ui-sm font-semibold text-ink">
          Symbols
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          A symbol stores reusable artwork. Instances are groups with a fresh snapshot of that art, so they transform
          and undo like any group; editing an instance does not update the definition.
        </p>
        {symbols.length === 0 ? (
          <p className="mt-3 rounded-ui border border-hairline px-2 py-2 text-ui-xs text-ink-faint">
            No symbols. Select one group and create the first one.
          </p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <NumberField label="Rows" value={rows} min={1} max={8} step={1} onChange={setRows} />
              <NumberField label="Columns" value={columns} min={1} max={8} step={1} onChange={setColumns} />
              <NumberField label="Gap" value={gap} min={0} max={500} step={1} suffix="px" onChange={setGap} />
            </div>
            <ul data-symbols-list className="mt-2 max-h-48 space-y-1 overflow-auto">
              {symbols.map((symbol) => (
                <li key={symbol.id} className="flex items-center gap-2 rounded-ui border border-hairline/70 px-2 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-ui-xs font-medium text-ink">{symbol.name}</p>
                    <p className="text-[10px] text-ink-faint">
                      {countSymbolInstances(editor.document, symbol.id)} instance(s)
                    </p>
                  </div>
                  <Button
                    variant="panel"
                    size="sm"
                    label={`Place ${symbol.name}`}
                    data={{ 'data-symbol-place': symbol.id }}
                    onClick={() => placeSymbolAtCenter(symbol.id)}
                  >
                    Place
                  </Button>
                  <Button
                    variant="panel"
                    size="sm"
                    label={`Place a set of ${symbol.name}`}
                    data={{ 'data-symbol-set': symbol.id }}
                    onClick={() => placeSymbolSet(symbol.id, rows, columns, gap)}
                  >
                    Set
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-4 flex justify-end gap-2">
          {canDetach && (
            <Button
              variant="quiet"
              size="md"
              data={{ 'data-detach-symbol': 'true' }}
              onClick={() => detachSelectedSymbol()}
            >
              Detach instance
            </Button>
          )}
          <Button
            variant="quiet"
            size="md"
            disabled={!canCreate}
            data={{ 'data-create-symbol': 'true' }}
            onClick={() => createSymbolFromSelection()}
          >
            New symbol from group
          </Button>
          <Button ref={closeRef} variant="quiet" size="md" onClick={() => workspaceStore.setSymbolsOpen(false)}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
