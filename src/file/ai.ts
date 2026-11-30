/**
 * PDF-compatible `.ai` interchange (Phase 8).
 *
 * Vectr writes a normal one-page PDF and embeds its native manifest as PDF comments, so Illustrator
 * and viewers open the page while Vectr can reopen the exact layer tree. This is not Illustrator's
 * private editable format; external `.ai` files fall back to the strict PDF importer.
 */

import { documentToPdf } from './pdf.ts'
import { pdfToDocument } from './pdfImport.ts'
import { deserializeDocument } from './serialize.ts'
import { validateDocument } from '../doc/validate.ts'
import type { Document } from '../doc/types.ts'

export type AiImportResult =
  | { ok: true; document: Document; native: boolean; warnings: string[] }
  | { ok: false; code: string; message: string }

function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function decodeBase64(value: string): string {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return new TextDecoder().decode(bytes)
}

/** Extracts the Vectr manifest comment block, or null for a normal PDF/AI file. */
export function nativeManifestIn(aiText: string): string | null {
  const match = /%VECTR-AI-BEGIN\r?\n([\s\S]*?)\r?\n%VECTR-AI-END/.exec(aiText)
  if (match === null) return null
  const encoded = match[1]
    .split(/\r?\n/)
    .map((line) => (line.startsWith('%') ? line.slice(1) : line))
    .join('')
  try {
    const decoded = decodeBase64(encoded)
    if (decoded.trim().startsWith('{')) return decoded
  } catch {
    return null
  }
  return null
}

/** Builds a PDF-compatible `.ai` with the native manifest embedded. */
export function documentToAi(document: Document, manifest: string, artboardId?: string | null): string {
  return documentToPdf(document, artboardId, { nativeManifest: encodeBase64(manifest) })
}

/** Imports a Vectr `.ai` natively, or falls back to the strict PDF importer. */
export function aiToDocument(aiText: string, documentName = 'Imported AI'): AiImportResult {
  try {
    return parseAiDocument(aiText, documentName)
  } catch (cause) {
    return {
      ok: false,
      code: 'invalid-ai',
      message: cause instanceof Error ? cause.message : 'The AI file could not be read.',
    }
  }
}

function parseAiDocument(aiText: string, documentName: string): AiImportResult {
  const native = nativeManifestIn(aiText)
  if (native !== null) {
    const parsed = deserializeDocument(native)
    if (!parsed.ok) return { ok: false, code: parsed.code, message: parsed.message }
    if (parsed.document.assets.length > 0) {
      return {
        ok: false,
        code: 'unsupported-ai',
        message: 'AI round-trip does not embed image assets yet; remove images or save the native project.',
      }
    }
    const valid = validateDocument(parsed.document)
    if (!valid.ok) return { ok: false, code: valid.issue.code, message: valid.issue.message }
    return { ok: true, document: { ...parsed.document, name: documentName }, native: true, warnings: [] }
  }
  const pdf = pdfToDocument(aiText, documentName)
  if (!pdf.ok) return { ok: false, code: pdf.code, message: pdf.message }
  if (pdf.warnings.length > 0) {
    return { ok: false, code: 'ai-unsupported', message: `AI/PDF import refused: ${pdf.warnings.join(' ')}` }
  }
  return { ok: true, document: pdf.document, native: false, warnings: [] }
}
