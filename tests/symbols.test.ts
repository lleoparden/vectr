/**
 * Symbols and instances (Phase 7.4): definition creation, placement with fresh ids, detach,
 * validation, persistence, and the dialog actions.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createGroup, createRect, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { createSymbolInstance } from '../src/doc/symbols.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { workspaceStore } from '../src/state/workspaceStore.ts'
import {
  createSymbolFromSelection,
  detachSelectedSymbol,
  placeSymbolAtCenter,
  placeSymbolSet,
} from '../src/app/actions.ts'
import type { Document, GroupNode } from '../src/doc/types.ts'

function fixture(): { document: Document; group: GroupNode; a: string; b: string } {
  const base = createDocument('Symbols')
  const group = createGroup('Art')
  const a = createRect('A', 10, 10, 80, 60)
  const b = createRect('B', 40, 30, 80, 60)
  let document = insertNodes(base, base.root.id, 0, [group])
  document = insertNodes(document, group.id, 0, [a, b])
  return { document, group, a: a.id, b: b.id }
}

function defined(document: Document, groupId: string): Document {
  const result = applyCommand(document, { type: 'defineSymbol', nodeId: groupId, symbolId: 'symbol-1', name: 'Symbol 1' })
  assert.equal(result.ok, true, result.ok ? '' : result.message)
  return result.ok ? result.document : document
}

test('a group becomes a symbol definition and its first instance, with an exact inverse', () => {
  const { document, group } = fixture()
  const result = applyCommand(document, { type: 'defineSymbol', nodeId: group.id, symbolId: 'symbol-1', name: 'Symbol 1' })
  assert.equal(result.ok, true)
  if (!result.ok) return
  assert.equal(result.document.symbols?.length, 1)
  assert.equal((findNode(result.document, group.id) as GroupNode).symbolId, 'symbol-1')
  assert.equal(validateDocument(result.document).ok, true)

  const undone = applyCommand(result.document, result.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal(undone.document.symbols?.length, 0)
  assert.equal((findNode(undone.document, group.id) as GroupNode).symbolId, undefined)
})

test('placing a symbol makes a group with fresh ids and the same art', () => {
  const { document, group, a } = fixture()
  const symbolDocument = defined(document, group.id)
  const symbol = symbolDocument.symbols?.[0]
  assert.ok(symbol !== undefined)
  if (symbol === undefined) return
  const instance = createSymbolInstance(symbol, 200, 150)
  const placed = applyCommand(symbolDocument, {
    type: 'insertNodes',
    parentId: symbolDocument.root.id,
    index: 0,
    nodes: [instance],
  })
  assert.equal(placed.ok, true)
  if (!placed.ok) return
  assert.equal(instance.symbolId, 'symbol-1')
  assert.equal(instance.transform.x, 200)
  assert.equal(instance.children.length, 2)
  assert.notEqual(instance.children[0]?.id, a, 'instance children have fresh ids')
  assert.equal(validateDocument(placed.document).ok, true)
  const undone = applyCommand(placed.document, placed.inverse)
  assert.equal(undone.ok, true)
  if (undone.ok) assert.equal(undone.document.root.children.some((child) => child.id === instance.id), false)
})

test('detaching clears the reference but keeps the artwork, and undo restores it', () => {
  const { document, group } = fixture()
  const symbolDocument = defined(document, group.id)
  const detached = applyCommand(symbolDocument, { type: 'setSymbolRef', nodeId: group.id, symbolId: null })
  assert.equal(detached.ok, true)
  if (!detached.ok) return
  assert.equal((findNode(detached.document, group.id) as GroupNode).symbolId, undefined)
  assert.equal((findNode(detached.document, group.id) as GroupNode).children.length, 2)
  const undone = applyCommand(detached.document, detached.inverse)
  assert.equal(undone.ok, true)
  if (undone.ok) assert.equal((findNode(undone.document, group.id) as GroupNode).symbolId, 'symbol-1')
})

test('a symbol still placed cannot be removed; a detached one can', () => {
  const { document, group } = fixture()
  const symbolDocument = defined(document, group.id)
  assert.equal(applyCommand(symbolDocument, { type: 'removeSymbol', symbolId: 'symbol-1' }).ok, false)
  const detached = applyCommand(symbolDocument, { type: 'setSymbolRef', nodeId: group.id, symbolId: null })
  assert.equal(detached.ok, true)
  if (detached.ok) assert.equal(applyCommand(detached.document, { type: 'removeSymbol', symbolId: 'symbol-1' }).ok, true)
})

test('the validator refuses an instance pointing at an absent symbol', () => {
  const { document, group } = fixture()
  const tampered: Document = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === group.id && child.type === 'group' ? { ...child, symbolId: 'missing' } : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
})

test('symbols survive save and reopen', () => {
  const { document, group } = fixture()
  const symbolDocument = defined(document, group.id)
  const reopened = deserializeDocument(serializeDocument(symbolDocument).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.equal(reopened.document.symbols?.[0]?.name, 'Symbol 1')
  assert.equal((findNode(reopened.document, group.id) as GroupNode).symbolId, 'symbol-1')
})

test('defining a symbol does not change the scene, and every placed instance has unique child ids', () => {
  const { document, group } = fixture()
  const symbolDocument = defined(document, group.id)
  assert.equal(buildScene(symbolDocument).shapes.length, buildScene(document).shapes.length)
  const symbol = symbolDocument.symbols?.[0]
  assert.ok(symbol !== undefined)
  if (symbol === undefined) return
  const first = createSymbolInstance(symbol, 0, 0)
  const second = createSymbolInstance(symbol, 200, 0)
  const placed = applyCommand(symbolDocument, {
    type: 'insertNodes',
    parentId: symbolDocument.root.id,
    index: 0,
    nodes: [first, second],
  })
  assert.equal(placed.ok, true)
  if (!placed.ok) return
  const ids = [first, second].flatMap((instance) => instance.children.map((child) => child.id))
  assert.equal(new Set(ids).size, ids.length, 'every instance child id is unique')
  assert.equal(validateDocument(placed.document).ok, true)
})

test('a transformed definition keeps its rotation and scale in a placed instance', () => {
  const { document, group } = fixture()
  const transformed = applyCommand(document, {
    type: 'setTransform',
    nodeId: group.id,
    transform: { x: 40, y: 30, rotation: 30, scaleX: 2, scaleY: 2 },
  })
  assert.equal(transformed.ok, true)
  if (!transformed.ok) return
  const symbolDocument = defined(transformed.document, group.id)
  const symbol = symbolDocument.symbols?.[0]
  assert.ok(symbol !== undefined)
  if (symbol === undefined) return
  const instance = createSymbolInstance(symbol, 0, 0)
  assert.equal(instance.children.length, 1)
  const wrapper = instance.children[0]
  assert.ok(wrapper !== undefined && wrapper.type === 'group')
  if (wrapper !== undefined && wrapper.type === 'group') {
    assert.equal(wrapper.transform.rotation, 30)
    assert.equal(wrapper.transform.scaleX, 2)
    assert.equal(wrapper.children.length, 2)
  }
})

test('placing a symbol set groups a grid of instances in one undo entry', () => {
  const { document, group } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([group.id])
  assert.equal(createSymbolFromSelection(), true)
  const symbolId = (findNode(documentStore.getState().document, group.id) as GroupNode).symbolId
  assert.ok(symbolId !== undefined)
  if (symbolId === undefined) return

  assert.equal(placeSymbolSet(symbolId, 2, 2, 10), true)
  const setId = documentStore.getState().selection[0]
  const set = setId === undefined ? null : findNode(documentStore.getState().document, setId)
  assert.ok(set !== null && set.type === 'group')
  if (set === null || set.type !== 'group') return
  assert.equal(set.children.length, 4)
  assert.equal(set.children.every((child) => child.type === 'group' && child.symbolId === symbolId), true)
  const positions = set.children.map((child) => (child.type === 'group' ? child.transform.x : 0))
  assert.equal(new Set(positions).size, 2, 'a two-column set has two x positions')
  const childIds = set.children.flatMap((child) => (child.type === 'group' ? child.children.map((grandchild) => grandchild.id) : []))
  assert.equal(new Set(childIds).size, childIds.length)

  documentStore.undo()
  assert.equal(findNode(documentStore.getState().document, set.id), null)
  assert.equal(documentStore.getState().document.symbols?.length, 1)
})

test('the dialog actions create, place, and detach an instance', () => {
  const { document, group } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([group.id])
  assert.equal(createSymbolFromSelection(), true)
  let instance = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(instance.symbolId !== undefined, true)
  const symbolId = instance.symbolId
  assert.ok(symbolId !== undefined)
  if (symbolId === undefined) return

  assert.equal(placeSymbolAtCenter(symbolId), true)
  const placed = documentStore.getState().selection[0]
  const placedNode = findNode(documentStore.getState().document, placed) as GroupNode
  assert.equal(placedNode.symbolId, symbolId)
  assert.equal(workspaceStore.getState().symbolsOpen, false)

  assert.equal(detachSelectedSymbol(), true)
  const detached = findNode(documentStore.getState().document, placed) as GroupNode
  assert.equal(detached.symbolId, undefined)
  documentStore.undo()
  instance = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(instance.symbolId, symbolId)
})
