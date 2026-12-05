/**
 * React export action (Phase 10). The compiler is a pure document transform; this action resolves
 * the image bytes it references, then writes the TSX and its assets through the desktop bridge.
 */

import { compileDocument } from '../../file/react.ts'
import { assetRegistry } from '../../state/assetRegistry.ts'
import { documentStore } from '../../state/documentStore.ts'
import { workspaceStore } from '../../state/workspaceStore.ts'

export type ReactExportResult = {
  ok: boolean
  /** Absolute paths written: the TSX first, then its assets. Empty when nothing was written. */
  files: string[]
  /** Asset receipts from main: the path and byte count actually written. */
  assets: Array<{ fileName: string; path: string; byteLength: number }>
}

const failure = (code: string, message: string): ReactExportResult => {
  documentStore.reportError(code, message)
  return { ok: false, files: [], assets: [] }
}

export async function exportReactFile(options: { path?: string } = {}): Promise<ReactExportResult> {
  const api = typeof window === 'undefined' ? undefined : window.vectrFiles
  if (api === undefined) {
    return failure('invalid-parent', 'React export is only available in the desktop app.')
  }
  const { document } = documentStore.getState()
  const compiled = compileDocument(document, {
    artboardId: workspaceStore.getState().activeArtboardId,
    assets: document.assets,
  })
  if (compiled.missingAssets.length > 0) {
    return failure(
      'invalid-asset',
      `React export stopped: image asset ${compiled.missingAssets.join(', ')} has no usable descriptor.`,
    )
  }
  const assets: Array<{ fileName: string; bytes: Uint8Array }> = []
  for (const asset of compiled.assets) {
    const record = assetRegistry.get(asset.assetId)
    if (record === undefined || record.bytes.byteLength === 0) {
      return failure(
        'invalid-asset',
        `React export stopped: image asset ${asset.assetId} is not available in this session.`,
      )
    }
    assets.push({ fileName: asset.fileName, bytes: record.bytes })
  }
  const suggestedName = `${document.name.trim() === '' ? 'Drawing' : document.name.trim().replace(/[^\w.-]+/g, '-')}.tsx`
  const result = await api.exportReact({
    suggestedName,
    content: compiled.code,
    assets,
    ...(options.path === undefined ? {} : { path: options.path }),
  })
  if (!result.ok) return failure(result.code, result.message)
  if (result.canceled) return { ok: false, files: [], assets: [] }
  return { ok: true, files: [result.path, ...result.assets.map((asset) => asset.path)], assets: result.assets }
}
