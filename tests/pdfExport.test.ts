/**
 * PDF export (Phase 8.3): one-page vector PDF structure, geometry, text, and xref integrity.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createEllipse, createGroup, createPath, createRect, createText, insertNodes } from '../src/doc/document.ts'
import { documentToPdf } from '../src/file/pdf.ts'
import type { Document } from '../src/doc/types.ts'

function fixture(): Document {
  const base = createDocument('PDF')
  const rect = createRect('Rect', 10, 20, 30, 40)
  rect.style.fill = '#ff0000'
  rect.style.stroke = { color: '#000000', width: 2 }
  const group = createGroup('Group')
  group.opacity = 0.5
  group.transform = { x: 5, y: 6, rotation: 0, scaleX: 1, scaleY: 1 }
  const ellipse = createEllipse('Ellipse', 50, 20, 40, 20)
  ellipse.style.fill = '#00ff00'
  const path = createPath('Path', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 10, outY: 0, smooth: false },
    { x: 40, y: 40, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  path.style.fill = '#0000ff'
  const text = createText('Label', 10, 100, 'Hello (PDF)')
  text.style.fill = '#123456'
  let document = insertNodes(base, base.root.id, 0, [rect, group, path, text])
  document = insertNodes(document, group.id, 0, [ellipse])
  return document
}

test('PDF export writes a one-page vector document with a valid xref', () => {
  const pdf = documentToPdf(fixture())
  assert.match(pdf, /^%PDF-1\.4/)
  assert.match(pdf, /\/Type \/Page/)
  assert.match(pdf, /MediaBox \[0 0 1200 800\]/)
  assert.match(pdf, / re\n/)
  assert.match(pdf, / c\n/)
  assert.match(pdf, /\(Hello \\\(PDF\\\)\) Tj/)
  assert.match(pdf, /\/BaseFont \/Helvetica/)
  assert.match(pdf, /%%EOF/)

  const start = Number(/startxref\n(\d+)/.exec(pdf)?.[1])
  assert.ok(Number.isFinite(start))
  assert.match(pdf.slice(start, start + 5), /xref/)
  for (const match of pdf.matchAll(/^(\d+) 0 obj$/gm)) {
    const id = Number(match[1])
    const offset = Number(new RegExp(`^${id} 0 obj$`, 'm').exec(pdf)?.index)
    assert.ok(offset > 0)
    const xrefEntry = new RegExp(`^${String(offset).padStart(10, '0')} 00000 n`, 'm')
    assert.match(pdf.slice(start), xrefEntry, `object ${id} has an xref entry`)
  }
})

test('PDF export uses the requested artboard size and offset', () => {
  const document = fixture()
  document.artboards = [{ id: 'board', name: 'Board', x: 100, y: 50, width: 200, height: 150 }]
  const pdf = documentToPdf(document, 'board')
  assert.match(pdf, /MediaBox \[0 0 200 150\]/)
  assert.match(pdf, /1 0 0 1 -100 -50 cm/)
})

test('PDF export adds bleed, TrimBox, and crop marks', () => {
  const pdf = documentToPdf(fixture(), null, { bleedMm: 10, cropMarks: true })
  assert.match(pdf, /MediaBox \[0 0 1256\.693 856\.693\]/)
  assert.match(pdf, /TrimBox \[28\.346 28\.346 1228\.346 828\.346\]/)
  assert.match(pdf, /1 0 0 1 28\.346 28\.346 cm/)
  assert.match(pdf, /0 0 0 RG/)
  assert.match(pdf, /m .* l S/)
})

test('PDF export adds registration marks and a colour bar in the bleed', () => {
  const pdf = documentToPdf(fixture(), null, {
    bleedMm: 10,
    registrationMarks: true,
    colourBars: true,
  })
  assert.match(pdf, /0 0 0 RG/)
  assert.equal((pdf.match(/ m /g) ?? []).length >= 8, true)
  assert.match(pdf, /0 0\.682 0\.937 rg/)
  assert.match(pdf, /re f/)
})
