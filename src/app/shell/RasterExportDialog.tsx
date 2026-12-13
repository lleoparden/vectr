/**
 * Raster export options (FILE-03): PNG, JPEG, or WebP of the active artboard at a scale multiple. The size
 * readout comes from the same `rasterSize` the export uses, so Export is disabled exactly when the
 * export would be refused.
 */

import { useEffect, useRef, useState } from 'react'

import { artboardRect } from '../../doc/artboards.ts'
import { rasterSize, RASTER_SCALES } from '../../geom/rasterSize.ts'
import { useEditorState } from '../../state/useEditorState.ts'
import { useWorkspaceState } from '../../state/useWorkspaceState.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'
import { exportRasterFile } from '../files/rasterExport.ts'
import { Button } from '../ui/components/Button.tsx'
import { NumberField, Readout, SelectField, ToggleField } from '../ui/components/fields.tsx'

type ScaleLabel = `${(typeof RASTER_SCALES)[number]}x`
const SCALE_LABELS = RASTER_SCALES.map((scale) => `${scale}x` as ScaleLabel)

export function RasterExportDialog() {
  const workspace = useWorkspaceState()
  const editor = useEditorState()
  const format = workspace.rasterExportOpen
  const exportRef = useRef<HTMLButtonElement>(null)
  const [scaleLabel, setScaleLabel] = useState<ScaleLabel>('1x')
  const [transparent, setTransparent] = useState(true)
  const [quality, setQuality] = useState(90)

  useEffect(() => {
    if (format === null) return
    exportRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        workspaceStore.setRasterExportOpen(null)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [format])

  if (format === null) return null

  const artboard = artboardRect(editor.document, workspace.activeArtboardId)
  const scale = Number.parseInt(scaleLabel, 10)
  const size = artboard === null ? null : rasterSize(artboard.width, artboard.height, scale)
  const label = { png: 'PNG', jpeg: 'JPEG', webp: 'WebP' }[format]

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="raster-export-title"
        data-raster-export="open"
        className="w-[340px] rounded-ui border border-hairline bg-chrome-raised p-4 shadow-xl shadow-black/50"
      >
        <h2 id="raster-export-title" className="text-ui-sm font-semibold text-ink">
          Export {label}
        </h2>
        <p className="mt-2 text-ui-xs leading-5 text-ink-muted">
          The active artboard as a {label} image. The scale multiplies the artboard&apos;s own pixel size.
        </p>
        <div className="mt-3 flex flex-col gap-1">
          <SelectField label="Scale" value={scaleLabel} options={SCALE_LABELS} onChange={setScaleLabel} />
          {format !== 'jpeg' && (
            <ToggleField label="Transparent background" checked={transparent} onChange={setTransparent} />
          )}
          {format !== 'png' && (
            <NumberField label="Quality" value={quality} min={1} max={100} step={1} suffix="%" onChange={setQuality} />
          )}
          <Readout
            label="Image size"
            value={size === null ? 'No artboard' : size.ok ? `${size.width} × ${size.height} px` : 'Too large'}
          />
          {size !== null && !size.ok && (
            <p role="alert" data-raster-export-limit="true" className="text-[10px] leading-4 text-danger">
              {size.message}
            </p>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="quiet" size="md" onClick={() => workspaceStore.setRasterExportOpen(null)}>
            Cancel
          </Button>
          <Button
            ref={exportRef}
            variant="primary"
            size="md"
            disabled={size === null || !size.ok}
            data={{ 'data-raster-export-apply': 'true' }}
            onClick={() => {
              void exportRasterFile({ format, scale, transparent, quality })
              workspaceStore.setRasterExportOpen(null)
            }}
          >
            Export
          </Button>
        </div>
      </div>
    </div>
  )
}
