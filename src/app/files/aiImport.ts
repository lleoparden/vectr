/**
 * `.ai` import action (Phase 8): prefer Vectr's embedded native manifest, otherwise fall back to the
 * strict PDF importer. Dirty work is refused rather than discarded.
 */

import { aiToDocument } from '../../file/ai.ts'
import { documentStore } from '../../state/documentStore.ts'

export async function importAiFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'AI import is only available in the desktop app.')
    return false
  }
  if (documentStore.isDirty()) {
    documentStore.reportError('unsaved-changes', 'Save or discard the current document before importing an AI file.')
    return false
  }
  const result = await api.importAi(options.path === undefined ? {} : { path: options.path })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  if (result.canceled) return false
  const name = result.name.replace(/\.ai$/i, '') || 'Imported AI'
  const parsed = aiToDocument(result.text, name)
  if (!parsed.ok) {
    documentStore.reportError(parsed.code, parsed.message)
    return false
  }
  documentStore.replaceDocument(parsed.document, { savedRevision: 0, filePath: null })
  documentStore.setRecovery({ available: false, savedAt: null })
  return true
}
