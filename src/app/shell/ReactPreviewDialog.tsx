/**
 * React export preview (Phase 10.3).
 *
 * The dialog shows the source artboard beside the compiled scene, lists how faithfully every layer
 * maps, and reports the round trip between the emitted TSX and the document. The compiled scene is
 * rendered from the reader's parsed values with inline CSS; generated TSX is never executed and the
 * preview is labelled as a value preview, because the developer's own Tailwind build resolves the
 * classes in the real app.
 */

import { createElement, Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { artboardRect } from '../../doc/artboards.ts'
import {
  previewStyleFor,
  roundTripDocument,
  type ParsedNode,
  type ParsedScene,
} from '../../file/reactRoundTrip.ts'
import { getActiveRenderer } from '../../render/activeRenderer.ts'
import { base64FromBytes } from '../../render/EditorRenderer.ts'
import { assetRegistry } from '../../state/assetRegistry.ts'
import { useEditorState } from '../../state/useEditorState.ts'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'
import { matrixRow, matrixStatusLabel } from '../../file/reactMatrix.ts'
import { exportReactFile } from '../files/reactExport.ts'
import { Button } from '../ui/components/Button.tsx'
import { EmptyState } from '../ui/components/EmptyState.tsx'

const STATUS_CLASS: Record<string, string> = {
  exact: 'text-ink-muted',
  approximate: 'text-accent-light',
  omitted: 'text-danger',
}

/** Expands a parsed component reference and turns every element into a real React element. */
function renderNode(
  node: ParsedNode,
  scene: ParsedScene,
  assetUrls: Map<string, string>,
  key: string,
  depth = 0,
): ReactNode {
  if (depth > 64) return null
  const component = scene.components.get(node.tag)
  if (component !== undefined) {
    return <Fragment key={key}>{renderNode(component, scene, assetUrls, key, depth + 1)}</Fragment>
  }

  const props: Record<string, unknown> = { key }
  const style = previewStyleFor(node) as CSSProperties
  if (Object.keys(style).length > 0) props.style = style
  for (const [name, value] of Object.entries(node.attributes)) {
    if (name === 'className' || name === 'alt') continue
    if (name === 'src') {
      const fileName = value.split('/').pop() ?? ''
      props.src = assetUrls.get(fileName) ?? value
      continue
    }
    props[name] = value
  }

  const children: ReactNode[] = []
  if (node.text !== '') children.push(node.text)
  node.children.forEach((child, index) => {
    children.push(renderNode(child, scene, assetUrls, `${key}-${index}`, depth + 1))
  })
  return createElement(node.tag, props, children.length === 0 ? undefined : children)
}

export function ReactPreviewDialog() {
  const workspace = useWorkspaceState()
  const editor = useEditorState()
  const open = workspace.reactPreviewOpen
  const closeRef = useRef<HTMLButtonElement>(null)
  const [snapshot, setSnapshot] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () =>
      open
        ? roundTripDocument(editor.document, {
            artboardId: workspace.activeArtboardId,
            assets: editor.document.assets,
          })
        : null,
    [open, editor.document, workspace.activeArtboardId],
  )

  const assetUrls = useMemo(() => {
    const urls = new Map<string, string>()
    if (report === null) return urls
    for (const asset of report.compile.assets) {
      const record = assetRegistry.get(asset.assetId)
      if (record !== undefined) {
        urls.set(asset.fileName, `data:${asset.mimeType};base64,${base64FromBytes(record.bytes)}`)
      }
    }
    return urls
  }, [report])

  useEffect(() => {
    if (!open) {
      setSnapshot(null)
      setCopied(false)
      return
    }
    const renderer = getActiveRenderer()
    setSnapshot(renderer?.renderArtboard(workspace.activeArtboardId, 640) ?? null)
  }, [open, workspace.activeArtboardId, editor.document.revision])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setReactPreviewOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [open])

  if (!open || report === null) return null

  const artboard = artboardRect(editor.document, workspace.activeArtboardId)
  const previewWidth = artboard?.width ?? 1200
  const previewHeight = artboard?.height ?? 800
  const scale = Math.min(420 / Math.max(previewWidth, 1), 300 / Math.max(previewHeight, 1), 1)
  const outcomes = report.compile.outcomes
  const scene = report.parsed
  const counts = {
    exact: outcomes.filter((outcome) => outcome.status === 'exact').length,
    approximate: outcomes.filter((outcome) => outcome.status === 'approximate').length,
    omitted: outcomes.filter((outcome) => outcome.status === 'omitted').length,
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.compile.code)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="react-preview-title"
        data-react-preview="open"
        className="flex max-h-[88vh] w-[980px] flex-col rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="react-preview-title" className="text-ui-sm font-semibold text-ink">
          Preview React Export
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          The active artboard beside the compiled scene, every layer&apos;s fidelity, and a read-back of the emitted
          TSX against the document. The preview resolves the emitted values inline; your Tailwind build resolves the
          real classes.
        </p>

        <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 gap-3">
          <section className="rounded-ui border border-hairline/70 p-2">
            <h3 className="text-ui-xs font-semibold text-ink">Source artboard</h3>
            <div className="mt-2 flex h-[300px] items-center justify-center overflow-hidden rounded-ui bg-chrome-sunken">
              {snapshot === null ? (
                <EmptyState>The canvas is still preparing this artboard.</EmptyState>
              ) : (
                <img
                  data-react-preview-source="true"
                  src={snapshot}
                  alt="The active artboard as the canvas draws it"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
          </section>

          <section className="rounded-ui border border-hairline/70 p-2">
            <h3 className="text-ui-xs font-semibold text-ink">Compiled scene · value preview</h3>
            <div className="mt-2 flex h-[300px] items-center justify-center overflow-hidden rounded-ui bg-chrome-sunken">
              <div
                data-react-preview-scene="true"
                style={{ width: previewWidth * scale, height: previewHeight * scale, overflow: 'hidden' }}
              >
                <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
                  {scene === null
                    ? <EmptyState>The emitted TSX could not be read back.</EmptyState>
                    : renderNode(scene.drawing, scene, assetUrls, 'root')}
                </div>
              </div>
            </div>
          </section>
        </div>

        <p className="mt-2 text-[10px] leading-4 text-ink-faint">
          {outcomes.length} exported components: {counts.exact} exact, {counts.approximate} approximate,{' '}
          {counts.omitted} omitted.
        </p>

        <div className="mt-2 grid min-h-0 grid-cols-2 gap-3">
          <section className="rounded-ui border border-hairline/70 p-2">
            <h3 className="text-ui-xs font-semibold text-ink">Per-layer outcomes</h3>
            <div className="mt-1 max-h-[150px] overflow-y-auto pr-1">
              {outcomes.length === 0 ? (
                <EmptyState>The document has no visible layers to export.</EmptyState>
              ) : (
                <ul className="space-y-1">
                  {outcomes.map((outcome) => (
                    <li key={outcome.nodeId} data-react-preview-outcome={outcome.status}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-ui-xs text-ink">{outcome.name}</span>
                        <span className={`shrink-0 text-[10px] uppercase tracking-wide ${STATUS_CLASS[outcome.status]}`}>
                          {outcome.status}
                        </span>
                      </div>
                      {outcome.reasons.length > 0 && (
                        <ul className="mt-0.5 list-disc pl-4 text-[10px] leading-4 text-ink-faint">
                          {outcome.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="rounded-ui border border-hairline/70 p-2">
            <h3 className="text-ui-xs font-semibold text-ink">Round trip</h3>
            <p
              data-react-preview-roundtrip={report.parseError === null ? 'clean' : 'parse-error'}
              className="mt-1 text-ui-xs leading-5 text-ink-muted"
            >
              {report.parseError !== null
                ? `The emitted TSX could not be read back: ${report.parseError}`
                : report.differences.length === 0
                  ? `Read back ${report.parsed?.components.size ?? 0} components with 0 differences.`
                  : `Read back ${report.parsed?.components.size ?? 0} components with ${report.differences.length} difference${report.differences.length === 1 ? '' : 's'}.`}
            </p>
            {report.parseError === null && report.differences.length > 0 && (
              <ul className="mt-1 max-h-[90px] space-y-0.5 overflow-y-auto pr-1 text-[10px] leading-4 text-danger">
                {report.differences.map((difference, index) => (
                  <li key={`${difference.component}-${difference.field}-${index}`}>
                    {difference.component} · {difference.field}: expected {difference.expected}, found{' '}
                    {difference.actual}
                  </li>
                ))}
              </ul>
            )}
            <h4 className="mt-2 text-[10px] font-medium uppercase tracking-wide text-ink-faint">Header warnings</h4>
            {report.compile.warnings.length === 0 ? (
              <p className="text-[10px] leading-4 text-ink-faint">None: every visible layer maps exactly.</p>
            ) : (
              <ul className="mt-0.5 max-h-[70px] list-disc space-y-0.5 overflow-y-auto pl-4 text-[10px] leading-4 text-ink-faint">
                {report.compile.warnings.map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            )}
            <h4 className="mt-2 text-[10px] font-medium uppercase tracking-wide text-ink-faint">Support matrix rows this document hits</h4>
            {report.compile.matrixIds.length === 0 ? (
              <p className="text-[10px] leading-4 text-ink-faint">None.</p>
            ) : (
              <ul data-react-preview-matrix="true" className="mt-0.5 max-h-[70px] list-disc space-y-0.5 overflow-y-auto pl-4 text-[10px] leading-4 text-ink-faint">
                {report.compile.matrixIds.map((id) => {
                  const row = matrixRow(id)
                  return <li key={id} data-matrix-id={id}>{row.capability}: {matrixStatusLabel(row.status)}</li>
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Button variant="quiet" size="md" data={{ 'data-react-preview-copy': 'true' }} onClick={() => void copy()}>
            {copied ? 'Copied' : 'Copy TSX'}
          </Button>
          <div className="flex gap-2">
            <Button
              variant="dialog"
              size="md"
              data={{ 'data-react-preview-export': 'true' }}
              onClick={() => {
                void exportReactFile()
                workspaceStore.setReactPreviewOpen(false)
              }}
            >
              Export…
            </Button>
            <Button ref={closeRef} variant="quiet" size="md" onClick={() => workspaceStore.setReactPreviewOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
