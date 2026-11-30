/**
 * PDF import (Phase 8.3): round-trip of Vectr's own one-page vector PDF and strict refusals.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createEllipse, createPath, createRect, createText, insertNodes } from '../src/doc/document.ts'
import { documentToPdf } from '../src/file/pdf.ts'
import { pdfToDocument } from '../src/file/pdfImport.ts'
import type { Document } from '../src/doc/types.ts'

function fixture(): Document {
  const base = createDocument('PDF import')
  const rect = createRect('Rect', 10, 20, 30, 40)
  rect.style.fill = '#ff0000'
  rect.style.stroke = { color: '#000000', width: 2 }
  const ellipse = createEllipse('Ellipse', 60, 20, 40, 20)
  ellipse.style.fill = '#00ff00'
  const path = createPath('Curve', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 10, outY: 0, smooth: false },
    { x: 40, y: 40, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  path.style.fill = '#0000ff'
  const text = createText('Label', 10, 100, 'Hello PDF')
  text.style.fill = '#123456'
  return insertNodes(base, base.root.id, 0, [rect, ellipse, path, text])
}

test('a Vectr PDF imports back into editable paths and text', () => {
  const pdf = documentToPdf(fixture())
  const result = pdfToDocument(pdf, 'Imported PDF')
  assert.equal(result.ok, true)
  if (!result.ok) return
  assert.deepEqual(result.warnings, [])
  assert.equal(result.document.artboards[0]?.width, 1200)
  assert.equal(result.document.artboards[0]?.height, 800)
  const shapes = result.document.root.children.filter((child) => child.type === 'path')
  const texts = result.document.root.children.filter((child) => child.type === 'text')
  assert.equal(shapes.length, 3)
  assert.equal(texts.length, 1)
  assert.equal(texts[0]?.type === 'text' ? texts[0].text : '', 'Hello PDF')
  assert.equal(texts[0]?.type === 'text' ? texts[0].style.fill : '', '#123456')
  assert.equal(shapes[0]?.type === 'path' ? shapes[0].style.fill : '', '#ff0000')
})

test('PDF import uses the page MediaBox and refuses compressed content', () => {
  const document = fixture()
  document.artboards = [{ id: 'board', name: 'Board', x: 0, y: 0, width: 200, height: 150 }]
  const pdf = documentToPdf(document, 'board')
  const result = pdfToDocument(pdf, 'Board')
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(result.document.artboards[0]?.width, 200)

  const compressed = pdf.replace('/Length', '/Filter /FlateDecode /Length')
  const refused = pdfToDocument(compressed)
  assert.equal(refused.ok, false)
  if (!refused.ok) assert.match(refused.message, /Compressed/)
})

test('PDF import uses TrimBox and removes the bleed offset', () => {
  const base = createDocument('TrimBox')
  const rect = createRect('Rect', 10, 20, 30, 40)
  const document = insertNodes(base, base.root.id, 0, [rect])
  const pdf = documentToPdf(document, null, { bleedMm: 10, cropMarks: true, registrationMarks: true })
  const result = pdfToDocument(pdf, 'TrimBox')
  assert.equal(result.ok, true)
  if (!result.ok) return
  assert.deepEqual(result.warnings, [])
  assert.equal(result.document.artboards[0]?.width, 1200)
  assert.equal(result.document.artboards[0]?.height, 800)
  const shape = result.document.root.children[0]
  assert.equal(shape?.type, 'path')
  if (shape?.type === 'path') {
    assert.ok(Math.abs(shape.transform.x - 10) < 0.01)
    assert.ok(Math.abs(shape.transform.y - 20) < 0.01)
  }
})

test('a non-PDF is refused', () => {
  const result = pdfToDocument('not a pdf')
  assert.equal(result.ok, false)
})
