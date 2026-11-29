/**
 * Group transparency (Phase 7.2): a group's own opacity, blend mode, and isolate flag, the ordered
 * layer chain that combines them with masks, and the Appearance actions.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createGroup, createRect, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { contentSignature } from '../src/render/signature.ts'
import { documentStore } from '../src/state/documentStore.ts'
import {
  setSelectionGroupBlendMode,
  setSelectionGroupIsolated,
  setSelectionGroupOpacity,
} from '../src/app/actions.ts'
import type { Document, GroupNode } from '../src/doc/types.ts'

function fixture(): { document: Document; group: GroupNode; a: string; b: string } {
  const base = createDocument('Transparency')
  const group = createGroup('Group')
  const a = createRect('A', 10, 10, 80, 60)
  const b = createRect('B', 40, 30, 80, 60)
  let document = insertNodes(base, base.root.id, 0, [group])
  document = insertNodes(document, group.id, 0, [a, b])
  return { document, group, a: a.id, b: b.id }
}

function styled(document: Document, groupId: string, patch: { opacity?: number; blendMode?: string; isolated?: boolean }): Document {
  const result = applyCommand(document, { type: 'setGroupStyle', groupId, ...patch } as never)
  assert.equal(result.ok, true, result.ok ? '' : `${result.code}: ${result.message}`)
  return result.ok ? result.document : document
}

test('group transparency round-trips and clears through its inverse', () => {
  const { document, group } = fixture()
  const applied = applyCommand(document, {
    type: 'setGroupStyle',
    groupId: group.id,
    opacity: 0.5,
    blendMode: 'multiply',
    isolated: true,
  })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const node = findNode(applied.document, group.id) as GroupNode
  assert.equal(node.opacity, 0.5)
  assert.equal(node.blendMode, 'multiply')
  assert.equal(node.isolated, true)
  assert.equal(validateDocument(applied.document).ok, true)

  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  const cleared = findNode(undone.document, group.id) as GroupNode
  assert.equal(cleared.opacity, undefined)
  assert.equal(cleared.blendMode, undefined)
  assert.equal(cleared.isolated, undefined)
})

test('non-groups, out-of-range opacity, unknown blends, and locked groups are refused', () => {
  const { document, group, a } = fixture()
  assert.equal(applyCommand(document, { type: 'setGroupStyle', groupId: a, opacity: 0.5 }).ok, false)
  assert.equal(applyCommand(document, { type: 'setGroupStyle', groupId: group.id, opacity: 2 }).ok, false)
  assert.equal(applyCommand(document, { type: 'setGroupStyle', groupId: group.id, blendMode: 'sharpen' as never }).ok, false)
  const locked = applyCommand(document, { type: 'setFlags', nodeId: group.id, locked: true, hidden: false })
  assert.equal(locked.ok, true)
  if (locked.ok) assert.equal(applyCommand(locked.document, { type: 'setGroupStyle', groupId: group.id, opacity: 0.5 }).ok, false)
})

test('the validator refuses an unusable group transparency field', () => {
  const { document, group } = fixture()
  const tampered = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === group.id && child.type === 'group' ? { ...child, opacity: 1.5 } : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
})

test('the scene chains group, mask, and mask-content layers in document order', () => {
  const { document, group, a, b } = fixture()
  const masked = styled(document, group.id, { opacity: 0.5, blendMode: 'multiply' })
  const withMask = applyCommand(masked, { type: 'setOpacityMask', groupId: group.id, maskChildId: a })
  assert.equal(withMask.ok, true)
  if (!withMask.ok) return

  const scene = buildScene(withMask.document)
  const shape = scene.shapes.find((entry) => entry.id === b)
  assert.ok(shape !== undefined)
  assert.equal(shape.layers.length, 3)
  assert.equal(shape.layers[0].kind, 'group')
  assert.equal(shape.layers[0].kind === 'group' ? shape.layers[0].opacity : null, 0.5)
  assert.equal(shape.layers[1].kind, 'mask')
  assert.equal(shape.layers[2].kind, 'maskContent')

  const plain = buildScene(document).shapes[0]
  assert.equal(plain.layers.length, 0, 'a normal group needs no layer')
})

test('nested group layers and isolation are outermost first', () => {
  const { document, group } = fixture()
  const inner = createGroup('Inner')
  let nested = insertNodes(document, group.id, 2, [inner])
  const child = createRect('Child', 0, 0, 20, 20)
  nested = insertNodes(nested, inner.id, 0, [child])
  nested = styled(nested, group.id, { opacity: 0.75 })
  nested = styled(nested, inner.id, { isolated: true })

  const shape = buildScene(nested).shapes.find((entry) => entry.id === child.id)
  assert.ok(shape !== undefined)
  assert.equal(shape.layers.length, 2)
  assert.deepEqual(
    shape.layers.map((layer) => (layer.kind === 'group' ? layer.id : layer.kind)),
    [`group:${group.id}`, `group:${inner.id}`],
  )
  assert.equal(shape.layers[1].kind === 'group' ? shape.layers[1].isolated : null, true)
})

test('group opacity changes the signature and survives save and reopen', () => {
  const { document, group } = fixture()
  const plain = contentSignature(buildScene(document).shapes)
  const translucent = contentSignature(buildScene(styled(document, group.id, { opacity: 0.4 })).shapes)
  assert.notEqual(plain, translucent)

  const saved = serializeDocument(styled(document, group.id, { opacity: 0.4, blendMode: 'screen', isolated: true }))
  const reopened = deserializeDocument(saved.manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  const node = findNode(reopened.document, group.id) as GroupNode
  assert.equal(node.opacity, 0.4)
  assert.equal(node.blendMode, 'screen')
  assert.equal(node.isolated, true)
})

test('Appearance actions set group opacity, blend, and isolation, and undo each', () => {
  const { document, group } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([group.id])

  setSelectionGroupOpacity(0.35)
  let node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.opacity, 0.35)
  documentStore.undo()
  node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.opacity, undefined)

  setSelectionGroupBlendMode('overlay')
  node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.blendMode, 'overlay')

  setSelectionGroupIsolated(true)
  node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.isolated, true)
  setSelectionGroupIsolated(false)
  node = findNode(documentStore.getState().document, group.id) as GroupNode
  assert.equal(node.isolated, undefined)
})
