/**
 * SVG import action (Phase 8.2). The main process reads the file; the renderer parses it, validates
 * the result, and only then replaces the document. Unsupported SVG features refuse the import
 * instead of silently dropping artwork.
 */

import { documentStore } from '../../state/documentStore.ts'
import { svgToDocument } from '../../file/svgImport.ts'
import { validateDocument } from '../../doc/validate.ts'

export async function importSvgFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'SVG import is only available in the desktop app.')
    return false
  }
  if (documentStore.isDirty()) {
    documentStore.reportError('unsaved-changes', 'Save or discard the current document before importing an SVG.')
    return false
  }
  const result = await api.importSvg(options.path === undefined ? {} : { path: options.path })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  if (result.canceled) return false
  const name = result.name.replace(/\.svgz?$/i, '') || 'Imported SVG'
  const parsed = svgToDocument(result.text, name)
  if (!parsed.ok) {
    documentStore.reportError(parsed.code, parsed.message)
    return false
  }
  if (parsed.warnings.length > 0) {
    documentStore.reportError('svg-unsupported', `SVG import refused: ${parsed.warnings.join(' ')}`)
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
