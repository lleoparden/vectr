/**
 * React export action (Phase 10.1). The compiler is a pure document transform; this action only
 * chooses the save path and writes the generated TSX through the desktop bridge.
 */

import { compileDocument } from '../../file/react.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export async function exportReactFile(options: { path?: string } = {}): Promise<boolean> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    documentStore.reportError('invalid-parent', 'React export is only available in the desktop app.')
    return false
  }
  const { document } = documentStore.getState()
  const compiled = compileDocument(document, workspaceStore.getState().activeArtboardId)
  const suggestedName = `${document.name.trim() === '' ? 'Drawing' : document.name.trim().replace(/[^\w.-]+/g, '-')}.tsx`
  const result = await api.exportFile({
    suggestedName,
    content: compiled.code,
    extension: 'tsx',
    filterName: 'React component',
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) {
    documentStore.reportError(result.code, result.message)
    return false
  }
  return result.canceled === false
}
