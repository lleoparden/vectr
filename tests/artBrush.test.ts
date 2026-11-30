/**
 * Art brushes (Phase 7.4): document brush data, the stroke reference, the resolved scene, and the
 * create/apply actions.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { contentSignature } from '../src/render/signature.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { createBrushFromSelection, setSelectionBrush } from '../src/app/actions.ts'
import type { ArtBrush, Document, RectNode } from '../src/doc/types.ts'

function art(): ArtBrush {
  const shape = createRect('Brush art', 0, 0, 40, 20)
  return { id: 'brush-1', name: 'Brush 1', art: shape }
}

function fixture(): { document: Document; rect: string } {
  const base = createDocument('Brush')
  const rect = createRect('Rect', 10, 10, 120, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), rect: rect.id }
}

function withBrush(document: Document): Document {
  const added = applyCommand(document, { type: 'addBrush', brush: art() })
  assert.equal(added.ok, true, added.ok ? '' : added.message)
  return added.ok ? added.document : document
}

function brushed(document: Document, nodeId: string, brushId: string | undefined): Document {
  const node = findNode(document, nodeId) as RectNode
  const result = applyCommand(document, {
    type: 'setStyle',
    nodeId,
    style: { ...node.style, brushId, stroke: node.style.stroke ?? { color: '#000000', width: 8 } },
  })
  assert.equal(result.ok, true)
  return result.ok ? result.document : document
}

test('a brush is document data with a round-trip inverse and a unique id', () => {
  const { document } = fixture()
  const added = applyCommand(document, { type: 'addBrush', brush: art() })
  assert.equal(added.ok, true)
  if (!added.ok) return
  assert.equal(added.document.brushes?.length, 1)
  assert.equal(applyCommand(added.document, { type: 'addBrush', brush: art() }).ok, false)
  assert.equal(applyCommand(added.document, { type: 'addBrush', brush: { ...art(), id: 'bad', art: createText('t', 0, 0, 'x') as never } }).ok, false)
  const undone = applyCommand(added.document, added.inverse)
  assert.equal(undone.ok, true)
  if (undone.ok) assert.equal(undone.document.brushes?.length, 0)
})

test('a brush used by artwork cannot be removed until the reference is cleared', () => {
  const { document, rect } = fixture()
  const withOne = withBrush(document)
  assert.equal(applyCommand(withOne, { type: 'removeBrush', brushId: 'brush-1' }).ok, true)
  const patterned = brushed(withOne, rect, 'brush-1')
  assert.equal(applyCommand(patterned, { type: 'removeBrush', brushId: 'brush-1' }).ok, false)
  assert.equal(applyCommand(brushed(patterned, rect, undefined), { type: 'removeBrush', brushId: 'brush-1' }).ok, true)
})

test('the validator refuses an absent brush reference and a brush on text', () => {
  const { document, rect } = fixture()
  assert.equal(validateDocument(brushed(document, rect, 'missing')).ok, false)

  const withOne = withBrush(document)
  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(withOne, withOne.root.id, 1, [text])
  const textNode = findNode(withText, text.id)
  assert.ok(textNode !== null && textNode.type === 'text')
  const result = applyCommand(withText, {
    type: 'setStyle',
    nodeId: text.id,
    style: { ...textNode.style, brushId: 'brush-1' },
  })
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(validateDocument(result.document).ok, false)
})

test('the scene resolves the brush art and the signature repaints when it changes', () => {
  const { document, rect } = fixture()
  const withOne = withBrush(document)
  const scene = buildScene(brushed(withOne, rect, 'brush-1'))
  assert.equal(scene.shapes[0].brushId, 'brush-1')
  assert.equal(scene.shapes[0].brushArt?.kind, 'rect')
  assert.equal(scene.shapes[0].brushArt?.width, 40)
  assert.notEqual(contentSignature(buildScene(document).shapes), contentSignature(scene.shapes))
})

test('brushes survive save and reopen', () => {
  const { document, rect } = fixture()
  const brushedDocument = brushed(withBrush(document), rect, 'brush-1')
  const reopened = deserializeDocument(serializeDocument(brushedDocument).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.equal(reopened.document.brushes?.[0]?.name, 'Brush 1')
  assert.equal((findNode(reopened.document, rect) as RectNode).style.brushId, 'brush-1')
})

test('New brush creates and applies in one undo entry; clearing restores the stroke', () => {
  const { document, rect } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([rect])
  assert.equal(createBrushFromSelection(), true)
  let node = findNode(documentStore.getState().document, rect) as RectNode
  const brushId = node.style.brushId
  assert.ok(brushId !== undefined)
  assert.equal(node.style.stroke?.width, 8)
  assert.equal(documentStore.getState().document.brushes?.length, 1)
  documentStore.undo()
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.brushId, undefined)
  assert.equal(documentStore.getState().document.brushes?.length, 0)

  assert.equal(createBrushFromSelection(), true)
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.ok(node.style.brushId !== undefined)
  assert.equal(setSelectionBrush(null), true)
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.brushId, undefined)
})
