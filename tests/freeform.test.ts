/**
 * Freeform gradients (Phase 7.5): point validation, the style/scene mapping, persistence, and the
 * one-entry action.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { freeformProblem } from '../src/doc/freeform.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { contentSignature } from '../src/render/signature.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { setSelectionFreeform } from '../src/app/actions.ts'
import type { Document, FreeformStop, RectNode } from '../src/doc/types.ts'

const points: FreeformStop[] = [
  { x: 0.2, y: 0.2, color: '#a94a4a' },
  { x: 0.8, y: 0.3, color: '#f3eee8' },
  { x: 0.5, y: 0.8, color: '#1b1b1f' },
]

function fixture(): { document: Document; rect: string } {
  const base = createDocument('Freeform')
  const rect = createRect('Rect', 10, 10, 120, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), rect: rect.id }
}

function withFreeform(document: Document, nodeId: string, stops: FreeformStop[] | undefined): Document {
  const node = findNode(document, nodeId) as RectNode
  const result = applyCommand(document, {
    type: 'setStyle',
    nodeId,
    style: { ...node.style, freeform: stops },
  })
  assert.equal(result.ok, true)
  return result.ok ? result.document : document
}

test('freeform points are validated: 2..16, in-box, hex colours', () => {
  assert.equal(freeformProblem(points), null)
  assert.notEqual(freeformProblem([points[0] as FreeformStop]), null)
  assert.notEqual(freeformProblem([{ x: -0.1, y: 0, color: '#ff0000' }, points[1] as FreeformStop]), null)
  assert.notEqual(freeformProblem([{ x: 0.1, y: 0.1, color: 'red' }, points[1] as FreeformStop]), null)
  assert.notEqual(
    freeformProblem(Array.from({ length: 17 }, (_, index) => ({ x: 0.5, y: 0.5, color: `#00000${index % 10}` }))),
    null,
  )
})

test('a freeform gradient reaches the scene, changes the signature, and persists', () => {
  const { document, rect } = fixture()
  const styled = withFreeform(document, rect, points)
  const scene = buildScene(styled)
  assert.deepEqual(scene.shapes[0].freeform, points)
  assert.notEqual(contentSignature(buildScene(document).shapes), contentSignature(scene.shapes))

  const reopened = deserializeDocument(serializeDocument(styled).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.deepEqual((findNode(reopened.document, rect) as RectNode).style.freeform, points)
  assert.equal(validateDocument(reopened.document).ok, true)
})

test('the validator refuses a malformed freeform gradient and text use', () => {
  const { document, rect } = fixture()
  assert.equal(validateDocument(withFreeform(document, rect, [{ x: 0.5, y: 0.5, color: '#ff0000' }])).ok, false)

  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(document, document.root.id, 1, [text])
  const textNode = findNode(withText, text.id)
  assert.ok(textNode !== null && textNode.type === 'text')
  const result = applyCommand(withText, {
    type: 'setStyle',
    nodeId: text.id,
    style: { ...textNode.style, freeform: points },
  })
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(validateDocument(result.document).ok, false)
})

test('the action sets and clears a freeform gradient in one undo entry', () => {
  const { document, rect } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([rect])
  assert.equal(setSelectionFreeform(points), true)
  let node = findNode(documentStore.getState().document, rect) as RectNode
  assert.deepEqual(node.style.freeform, points)
  assert.equal(setSelectionFreeform(null), true)
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.freeform, undefined)
  documentStore.undo()
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.deepEqual(node.style.freeform, points)
})
