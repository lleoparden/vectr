import assert from 'node:assert/strict'
import test from 'node:test'
import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import type { RectNode } from '../src/doc/types.ts'

function fixture() {
  const base = createDocument('Strokes')
  const rect = createRect('Rect', 10, 20, 100, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), id: rect.id }
}

test('a stroke stack stores layers, validates, and clears through its inverse', () => {
  const { document, id } = fixture()
  const layers = [
    { color: '#A94A4A', width: 4, opacity: 1 },
    { color: '#4F7CFF', width: 1, opacity: 0.5 },
  ]
  const applied = applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: layers })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  assert.deepEqual((findNode(applied.document, id) as RectNode).style.strokes, layers)
  assert.equal(validateDocument(applied.document).ok, true)
  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, id) as RectNode).style.strokes, undefined)
})

test('an empty stroke stack and an out-of-range width are refused', () => {
  const { document, id } = fixture()
  assert.equal(applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: [] }).ok, false)
  assert.equal(
    applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: [{ color: '#000000', width: -1, opacity: 1 }] }).ok,
    false,
  )
})
