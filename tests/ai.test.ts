/**
 * PDF-compatible `.ai` interchange (Phase 8): native manifest round trip and PDF fallback.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createRect, insertNodes } from '../src/doc/document.ts'
import { aiToDocument, documentToAi, nativeManifestIn } from '../src/file/ai.ts'
import { serializeDocument } from '../src/file/serialize.ts'
import type { Document } from '../src/doc/types.ts'

function fixture(): Document {
  const base = createDocument('AI & <test>')
  const rect = createRect('Rect', 10, 20, 30, 40)
  rect.style.fill = '#ff0000'
  return insertNodes(base, base.root.id, 0, [rect])
}

test('a Vectr AI embeds and restores the exact native layer tree', () => {
  const document = fixture()
  const manifest = serializeDocument(document).manifest
  const ai = documentToAi(document, manifest)
  assert.match(ai, /^%PDF-1\.4/)
  assert.match(ai, /%VECTR-AI-BEGIN/)
  assert.ok(nativeManifestIn(ai)?.includes('AI & <test>') || nativeManifestIn(ai)?.includes('AI'))

  const imported = aiToDocument(ai, 'Round trip')
  assert.equal(imported.ok, true)
  if (!imported.ok) return
  assert.equal(imported.native, true)
  assert.deepEqual(imported.warnings, [])
  assert.equal(imported.document.root.children.length, 1)
  const shape = imported.document.root.children[0]
  assert.equal(shape?.type, 'rect')
  assert.equal(shape?.type === 'rect' ? shape.style.fill : '', '#ff0000')
  assert.equal(imported.document.name, 'Round trip')
})

test('a plain PDF falls back to the strict PDF importer', () => {
  const document = fixture()
  const ai = documentToAi(document, serializeDocument(document).manifest)
  const withoutNative = ai.replace(/%VECTR-AI-BEGIN[\s\S]*?%VECTR-AI-END/, '')
  const imported = aiToDocument(withoutNative, 'PDF fallback')
  assert.equal(imported.ok, true)
  if (!imported.ok) return
  assert.equal(imported.native, false)
  assert.equal(imported.document.root.children.length, 1)
})

test('AI import refuses manifests with image assets', () => {
  const document = fixture()
  const withAsset: Document = {
    ...document,
    assets: [{ id: 'asset-1', name: 'photo.png', mimeType: 'image/png', width: 10, height: 10, hash: 'hash' } as never],
  }
  const ai = documentToAi(withAsset, serializeDocument(withAsset).manifest)
  const imported = aiToDocument(ai, 'Assets')
  assert.equal(imported.ok, false)
  if (!imported.ok) assert.match(imported.message, /image assets/)
})
