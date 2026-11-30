/**
 * PDF export action (Phase 8.3). Builds the PDF from the document and hands it to the main process
 * for the save dialog and write; an explicit path exists only for automated evidence.
 */

import { documentToPdf } from '../../file/pdf.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export async function exportPdfFile(options: {
  path?: string
  bleedMm?: number
  cropMarks?: boolean
  registrationMarks?: boolean
  colourBars?: boolean
} = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'PDF export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  const pdf = documentToPdf(document, workspaceStore.getState().activeArtboardId, {
    bleedMm: options.bleedMm,
    cropMarks: options.cropMarks,
    registrationMarks: options.registrationMarks,
    colourBars: options.colourBars,
  })
  const suggestedName = `${document.name.trim() === '' ? 'Untitled' : document.name.trim()}.pdf`
  const result = await api.exportFile({
    suggestedName,
    content: pdf,
    extension: 'pdf',
    filterName: 'PDF',
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}
