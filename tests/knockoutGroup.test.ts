/**
 * Knockout groups (Phase 7.2): sibling members erase what is beneath them instead of blending.
 * Only vector-shape children are supported, and that rule is enforced on insert, move, and load.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createGroup, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { setSelectionGroupKnockout } from '../src/app/actions.ts'
import type { Document, GroupNode } from '../src/doc/types.ts'

function fixture(): { document: Document; group: GroupNode; a: string; b: string } {
  const base = createDocument('Knockout')
  const group = createGroup('Knockout group')
  const a = createRect('A', 10, 10, 80, 60)
  const b = createRect('B', 40, 30, 80, 60)
  let document = insertNodes(base, base.root.id, 0, [group])
  document = insertNodes(document, group.id, 0, [a, b])
  return { document, group, a: a.id, b: b.id }
}

test('knockout is a group flag with an exact inverse and shape-only validation', () => {
  const { document, group } = fixture()
  const applied = applyCommand(document, { type: 'setGroupStyle', groupId: group.id, knockout: true })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  assert.equal((findNode(applied.document, group.id) as GroupNode).knockout, true)
  assert.equal(validateDocument(applied.document).ok, true)
  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, group.id) as GroupNode).knockout, undefined)
})

test('a knockout group refuses non-vector children, on enable, insert, and move', () => {
  const { document, group } = fixture()
  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(document, group.id, 2, [text])
  assert.equal(applyCommand(withText, { type: 'setGroupStyle', groupId: group.id, knockout: true }).ok, false)

  const knocked = applyCommand(document, { type: 'setGroupStyle', groupId: group.id, knockout: true })
  assert.equal(knocked.ok, true)
  if (!knocked.ok) return
  const outside = createText('Outside', 0, 0, 'Outside')
  const withOutside = insertNodes(knocked.document, knocked.document.root.id, 1, [outside])
  assert.equal(
    applyCommand(withOutside, { type: 'insertNodes', parentId: group.id, index: 2, nodes: [outside] }).ok,
    false,
  )
  const moved = applyCommand(withOutside, { type: 'moveNode', nodeId: outside.id, parentId: group.id, index: 2 })
  assert.equal(moved.ok, false)
})

test('the document validator refuses a knockout group with a text child', () => {
  const { document, group } = fixture()
  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(document, group.id, 2, [text])
  const tampered: Document = {
    ...withText,
    root: {
      ...withText.root,
      children: withText.root.children.map((child) =>
        child.id === group.id && child.type === 'group' ? { ...child, knockout: true } : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
  if (!result.ok) assert.equal(result.issue.code, 'invalid-parent')
})

test('the scene marks the knockout layer and the member shapes', () => {
  const { document, group, a, b } = fixture()
  const applied = applyCommand(document, { type: 'setGroupStyle', groupId: group.id, knockout: true })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const shape = buildScene(applied.document).shapes.find((entry) => entry.id === b)
  assert.ok(shape !== undefined)
  assert.equal(shape.knockout, true)
  assert.equal(shape.layers[0].kind === 'group' ? shape.layers[0].knockout : null, true)
  const plain = buildScene(document).shapes.find((entry) => entry.id === a)
  assert.equal(plain?.knockout, false)
})

test('knockout survives save and reopen', () => {
  const { document, group } = fixture()
  const applied = applyCommand(document, { type: 'setGroupStyle', groupId: group.id, knockout: true, opacity: 0.6 })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const reopened = deserializeDocument(serializeDocument(applied.document).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  const node = findNode(reopened.document, group.id) as GroupNode
  assert.equal(node.knockout, true)
  assert.equal(node.opacity, 0.6)
})

test('the Appearance action toggles knockout and undo removes it', () => {
  const { document, group } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([group.id])
  setSelectionGroupKnockout(true)
  let node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.knockout, true)
  documentStore.undo()
  node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.knockout, undefined)
})
