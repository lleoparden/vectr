/**
 * PDF-compatible `.ai` export (Phase 8). The file is a normal one-page PDF with the native manifest
 * embedded as comments; images are refused because their assets are not embedded yet.
 */

import { documentToAi } from '../../file/ai.ts'
import { serializeDocument } from '../../file/serialize.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export async function exportAiFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'AI export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  if (document.assets.length > 0) {
    documentStore.reportError('unsupported-ai', 'AI export does not embed image assets yet; remove images first.')
    return false
  }
  const manifest = serializeDocument(document).manifest
  const ai = documentToAi(document, manifest, workspaceStore.getState().activeArtboardId)
  const suggestedName = `${document.name.trim() === '' ? 'Untitled' : document.name.trim()}.ai`
  const result = await api.exportFile({
    suggestedName,
    content: ai,
    extension: 'ai',
    filterName: 'Illustrator',
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}
