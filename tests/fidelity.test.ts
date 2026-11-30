/**
 * File-fidelity diagnostics (Phase 8): the published exact/approximated/omitted report.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createRect, insertNodes } from '../src/doc/document.ts'
import { fidelityReports } from '../src/file/fidelity.ts'
import type { Document } from '../src/doc/types.ts'

function fixture(): Document {
  const base = createDocument('Fidelity')
  const rect = createRect('Rect', 10, 10, 100, 80)
  rect.style.gradient = {
    type: 'linear',
    stops: [{ offset: 0, color: '#ff0000' }, { offset: 1, color: '#0000ff' }],
    from: { x: 0, y: 0 },
    to: { x: 1, y: 0 },
  }
  rect.style.effects = [{ type: 'dropShadow', x: 2, y: 2, blur: 4, color: '#000000', opacity: 0.5 }]
  return insertNodes(base, base.root.id, 0, [rect])
}

test('fidelity names exact, approximate, and omitted features per format', () => {
  const reports = fidelityReports(fixture())
  assert.deepEqual(reports.map((report) => report.format), ['SVG', 'PDF', 'AI'])
  const svg = reports[0]
  assert.ok(svg.exact.some((entry) => entry.includes('gradients')))
  assert.ok(svg.omitted.some((entry) => entry.includes('Drop shadows')))
  const pdf = reports[1]
  assert.ok(pdf.approximate.some((entry) => entry.includes('Gradients fall back')))
  const ai = reports[2]
  assert.ok(ai.exact.some((entry) => entry.includes('native manifest')))
  assert.ok(ai.approximate.some((entry) => entry.includes('Illustrator sees the PDF page')))
})

test('a plain document still reports the baseline exact surface', () => {
  const base = createDocument('Plain')
  const rect = createRect('Rect', 0, 0, 10, 10)
  const reports = fidelityReports(insertNodes(base, base.root.id, 0, [rect]))
  assert.ok(reports.every((report) => report.exact.length > 0))
  assert.equal(reports[0]?.approximate.some((entry) => entry.includes('Gradients')), false)
})
