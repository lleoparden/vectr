/**
 * Per-layer gradients (Phase 7.1): a fill or stroke layer can paint a gradient in its own box, the
 * command and the validator share one definition, and the Appearance actions edit one row.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import {
  createDocument,
  createRect,
  findNode,
  insertNodes,
} from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { contentSignature } from '../src/render/signature.ts'
import { buildScene } from '../src/render/scene.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { addFillLayer, addStrokeLayer, moveFillLayer, updateFillLayer, updateStrokeLayer } from '../src/app/actions.ts'
import type { FillGradient, RectNode } from '../src/doc/types.ts'

const GRADIENT: FillGradient = {
  type: 'linear',
  stops: [
    { offset: 0, color: '#A94A4A' },
    { offset: 1, color: '#F3EEE8' },
  ],
  from: { x: 0.5, y: 1 },
  to: { x: 0.5, y: 0 },
}

function fixture(): { document: ReturnType<typeof createDocument>; id: string } {
  const base = createDocument('Layer gradients')
  const rect = createRect('Rect', 10, 20, 100, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), id: rect.id }
}

test('fill and stroke layers store gradients through the command and clear through the inverse', () => {
  const { document, id } = fixture()
  const fills = [{ color: '#A94A4A', opacity: 1, gradient: GRADIENT }]
  const strokes = [{ color: '#4F7CFF', width: 3, opacity: 1, gradient: { ...GRADIENT, type: 'radial' as const } }]

  const filled = applyCommand(document, { type: 'setFills', nodeId: id, fills })
  assert.equal(filled.ok, true)
  if (!filled.ok) return
  assert.deepEqual((findNode(filled.document, id) as RectNode).style.fills, fills)
  assert.equal(validateDocument(filled.document).ok, true)

  const stroked = applyCommand(filled.document, { type: 'setStrokes', nodeId: id, strokes })
  assert.equal(stroked.ok, true)
  if (!stroked.ok) return
  assert.deepEqual((findNode(stroked.document, id) as RectNode).style.strokes, strokes)
  assert.equal(validateDocument(stroked.document).ok, true)

  const undone = applyCommand(stroked.document, stroked.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, id) as RectNode).style.strokes, undefined)
})

test('unusable per-layer gradients are refused with a specific code', () => {
  const { document, id } = fixture()
  const refused = (gradient: Record<string, unknown>, code: string) => {
    const result = applyCommand(document, {
      type: 'setFills',
      nodeId: id,
      fills: [{ color: '#000000', opacity: 1, gradient: gradient as never }],
    })
    assert.equal(result.ok, false, JSON.stringify(gradient))
    if (!result.ok) assert.equal(result.code, code, JSON.stringify(gradient))
  }
  refused({ ...GRADIENT, type: 'diagonal' }, 'invalid-index')
  refused({ ...GRADIENT, stops: [{ offset: 0, color: '#000000' }] }, 'invalid-index')
  refused({ ...GRADIENT, stops: [{ offset: 0, color: '#000000' }, { offset: 2, color: '#ffffff' }] }, 'non-finite')
  refused({ ...GRADIENT, stops: [{ offset: 0, color: 'red' }, { offset: 1, color: '#ffffff' }] }, 'invalid-index')
  refused({ ...GRADIENT, from: { x: 0.5, y: 0.5 }, to: { x: 0.5, y: 0.5 } }, 'invalid-index')
  refused({ ...GRADIENT, stops: [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }], from: { x: 0, y: 0 }, to: { x: Number.NaN, y: 1 } }, 'non-finite')
})

test('the document validator refuses a layer gradient edited behind the command path', () => {
  const { document, id } = fixture()
  const tampered = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === id && child.type === 'rect'
          ? {
              ...child,
              style: {
                ...child.style,
                fills: [{ color: '#000000', opacity: 1, gradient: { ...GRADIENT, stops: [] } }],
              },
            }
          : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
  if (!result.ok) assert.equal(result.issue.code, 'invalid-index')
})

test('a per-layer gradient survives save and reopen', () => {
  const { document, id } = fixture()
  const applied = applyCommand(document, {
    type: 'setFills',
    nodeId: id,
    fills: [{ color: '#000000', opacity: 1, gradient: GRADIENT }],
  })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const reopened = deserializeDocument(serializeDocument(applied.document).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  const node = findNode(reopened.document, id) as RectNode
  assert.deepEqual(node.style.fills?.[0]?.gradient, GRADIENT)
  assert.equal(buildScene(reopened.document).shapes[0].fills?.[0]?.gradient?.type, 'linear')
})

test('changing a layer gradient changes the bucket signature', () => {
  const { document, id } = fixture()
  const applied = applyCommand(document, {
    type: 'setFills',
    nodeId: id,
    fills: [{ color: '#000000', opacity: 1, gradient: GRADIENT }],
  })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const base = contentSignature(buildScene(applied.document).shapes)
  const radial = applyCommand(applied.document, {
    type: 'setFills',
    nodeId: id,
    fills: [{ color: '#000000', opacity: 1, gradient: { ...GRADIENT, type: 'radial' } }],
  })
  assert.equal(radial.ok, true)
  if (!radial.ok) return
  assert.notEqual(base, contentSignature(buildScene(radial.document).shapes))
  const recoloured = applyCommand(applied.document, {
    type: 'setFills',
    nodeId: id,
    fills: [{ color: '#000000', opacity: 1, gradient: { ...GRADIENT, stops: [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }] } }],
  })
  assert.equal(recoloured.ok, true)
  if (!recoloured.ok) return
  assert.notEqual(base, contentSignature(buildScene(recoloured.document).shapes))
})

test('starting a stack keeps the visible gradient on its first layer', () => {
  const base = createDocument('Seed gradients')
  const rect = createRect('Rect', 10, 10, 100, 80)
  rect.style.gradient = GRADIENT
  rect.style.gradientTarget = 'stroke'
  const document = insertNodes(base, base.root.id, 0, [rect])
  documentStore.replaceDocument(document)
  documentStore.setSelection([rect.id])

  addFillLayer()
  let node = findNode(documentStore.getState().document, rect.id) as RectNode
  assert.deepEqual(node.style.fills?.[0]?.gradient, GRADIENT)

  addStrokeLayer()
  node = findNode(documentStore.getState().document, rect.id) as RectNode
  assert.deepEqual(node.style.strokes?.[0]?.gradient, GRADIENT)
})

test('Appearance actions edit fill and stroke layer gradients and reorder fills', () => {
  const { document, id } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([id])

  addFillLayer()
  updateFillLayer(0, { gradient: GRADIENT, opacity: 0.6, blendMode: 'multiply' })
  let node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.fills?.[0]?.gradient, GRADIENT)
  assert.equal(node.style.fills?.[0]?.opacity, 0.6)
  assert.equal(node.style.fills?.[0]?.blendMode, 'multiply')

  moveFillLayer(0, 1)
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.fills?.[1]?.gradient?.type, 'linear')
  documentStore.undo()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.fills?.[0]?.gradient?.type, 'linear')

  addStrokeLayer()
  updateStrokeLayer(0, { gradient: { ...GRADIENT, type: 'radial' } })
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.strokes?.[0]?.gradient?.type, 'radial')
  updateStrokeLayer(0, { gradient: null })
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.strokes?.[0]?.gradient, undefined)
})
