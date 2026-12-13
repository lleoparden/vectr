/**
 * Raster export action (FILE-03). Draws the active artboard through the renderer's own recorded
 * pictures at the chosen scale and hands the encoded bytes to the main process for the save dialog.
 * An explicit `path` exists only for automated evidence.
 */

import { artboardRect } from '../../doc/artboards.ts'
import { clampJpegQuality, rasterSize, type RasterFormat } from '../../geom/rasterSize.ts'
import { getActiveRenderer } from '../../render/activeRenderer.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export type RasterExportOptions = {
  format: RasterFormat
  scale: number
  /** PNG and WebP; JPEG always gets the white page. */
  transparent?: boolean
  quality?: number
  path?: string
}

export async function exportRasterFile(options: RasterExportOptions): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  const renderer = getActiveRenderer()
  if (api === undefined || renderer === null) {
    documentStore.reportError('invalid-parent', 'Image export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  const artboardId = workspaceStore.getState().activeArtboardId
  const artboard = artboardRect(document, artboardId)
  if (artboard === null) {
    documentStore.reportError('invalid-export', 'There is no artboard to export.')
    return false
  }
  const size = rasterSize(artboard.width, artboard.height, options.scale)
  if (!size.ok) {
    documentStore.reportError('invalid-export', size.message)
    return false
  }
  const bytes = await renderer.exportArtboardBytes(artboard.id, {
    width: size.width,
    height: size.height,
    format: options.format,
    quality: clampJpegQuality(options.quality ?? 90),
    transparent: options.transparent === true,
  })
  if (bytes === null) {
    documentStore.reportError('invalid-export', 'The image could not be drawn; try a lower scale.')
    return false
  }
  const extension = options.format === 'jpeg' ? 'jpg' : options.format
  const filterName = { png: 'PNG image', jpeg: 'JPEG image', webp: 'WebP image' }[options.format]
  const base = document.name.trim() === '' ? 'Untitled' : document.name.trim()
  const result = await api.exportFile({
    suggestedName: `${base}.${extension}`,
    bytes,
    extension,
    filterName,
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}
