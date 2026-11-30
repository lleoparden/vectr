/**
 * PDF import action (Phase 8.3). The main process reads the file as Latin-1 text; the renderer
 * parses it, validates the result, and only then replaces a clean document. Unsupported PDF
 * features refuse the import.
 */

import { documentStore } from '../../state/documentStore.ts'
import { pdfToDocument } from '../../file/pdfImport.ts'
import { validateDocument } from '../../doc/validate.ts'

export async function importPdfFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'PDF import is only available in the desktop app.')
    return false
  }
  if (documentStore.isDirty()) {
    documentStore.reportError('unsaved-changes', 'Save or discard the current document before importing a PDF.')
    return false
  }
  const result = await api.importPdf(options.path === undefined ? {} : { path: options.path })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  if (result.canceled) return false
  const name = result.name.replace(/\.pdf$/i, '') || 'Imported PDF'
  const parsed = pdfToDocument(result.text, name)
  if (!parsed.ok) {
    documentStore.reportError(parsed.code, parsed.message)
    return false
  }
  if (parsed.warnings.length > 0) {
    documentStore.reportError('pdf-unsupported', `PDF import refused: ${parsed.warnings.join(' ')}`)
    return false
  }
  const valid = validateDocument(parsed.document)
  if (!valid.ok) {
    documentStore.reportError(valid.issue.code, valid.issue.message)
    return false
  }
  documentStore.replaceDocument(parsed.document, { savedRevision: 0, filePath: null })
  documentStore.setRecovery({ available: false, savedAt: null })
  return true
}
