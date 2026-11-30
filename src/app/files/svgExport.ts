/**
 * SVG export action (Phase 8). Builds the SVG from the document and hands it to the main process for
 * the save dialog and disk write; an explicit path exists only for automated evidence.
 */

import { documentToSvg } from '../../file/svg.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export async function exportSvgFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'SVG export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  const svg = documentToSvg(document, { artboardId: workspaceStore.getState().activeArtboardId })
  const suggestedName = `${document.name.trim() === '' ? 'Untitled' : document.name.trim()}.svg`
  const result = await api.exportFile({ suggestedName, content: svg, ...(options.path === undefined ? {} : { path: options.path }) })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}

/** SVGZ export: the same SVG text, gzipped by the main process. */
export async function exportSvgzFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'SVGZ export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  const svg = documentToSvg(document, { artboardId: workspaceStore.getState().activeArtboardId })
  const suggestedName = `${document.name.trim() === '' ? 'Untitled' : document.name.trim()}.svgz`
  const result = await api.exportFile({
    suggestedName,
    content: svg,
    extension: 'svgz',
    filterName: 'SVGZ',
    gzip: true,
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}
