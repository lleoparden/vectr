/**
 * Stacked fills (Phase 7.1): the fill-stack command, its inverse, and its refusals.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import type { RectNode } from '../src/doc/types.ts'

function fixture(): { document: ReturnType<typeof createDocument>; id: string } {
  const base = createDocument('Fills')
  const rect = createRect('Rect', 10, 20, 100, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), id: rect.id }
}

test('a fill stack stores layers and clears through its inverse', () => {
  const { document, id } = fixture()
  const layers = [
    { color: '#A94A4A', opacity: 1 },
    { color: '#4F7CFF', opacity: 0.5 },
  ]
  const applied = applyCommand(document, { type: 'setFills', nodeId: id, fills: layers })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const node = findNode(applied.document, id) as RectNode
  assert.deepEqual(node.style.fills, layers)
  assert.equal(validateDocument(applied.document).ok, true)

  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, id) as RectNode).style.fills, undefined)
})

test('an empty stack and an out-of-range opacity are refused', () => {
  const { document, id } = fixture()
  assert.equal(applyCommand(document, { type: 'setFills', nodeId: id, fills: [] }).ok, false)
  assert.equal(
    applyCommand(document, { type: 'setFills', nodeId: id, fills: [{ color: '#000000', opacity: 2 }] }).ok,
    false,
  )
})
