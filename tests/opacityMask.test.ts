/**
 * Opacity masks (Phase 7.2): a group-owned mask child, its luminance in the scene, its inverse,
 * refusals, nesting, and persistence.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createGroup, createRect, createText, duplicateSubtree, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { buildScene, type SceneShape } from '../src/render/scene.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import type { Document, GroupNode } from '../src/doc/types.ts'

function maskLayers(shape: SceneShape | undefined) {
  return shape?.layers.filter((layer) => layer.kind === 'mask') ?? []
}

function fixture(): { document: Document; group: GroupNode; content: string; mask: string } {
  const base = createDocument('Mask')
  const group = createGroup('Masked group')
  const content = createRect('Content', 10, 10, 120, 90)
  const mask = createRect('Mask', 0, 0, 80, 80)
  let document = insertNodes(base, base.root.id, 0, [group])
  document = insertNodes(document, group.id, 0, [content, mask])
  return { document, group, content: content.id, mask: mask.id }
}

function masked(document: Document, groupId: string, maskId: string | null, inverted = false): Document {
  const result = applyCommand(document, { type: 'setOpacityMask', groupId, maskChildId: maskId, inverted })
  assert.equal(result.ok, true, result.ok ? '' : `${result.code}: ${result.message}`)
  return result.ok ? result.document : document
}

test('a group masks to its child, the scene carries the luminance, and the inverse releases it', () => {
  const { document, group, mask } = fixture()
  const result = applyCommand(document, { type: 'setOpacityMask', groupId: group.id, maskChildId: mask })
  assert.equal(result.ok, true)
  if (!result.ok) return
  assert.equal((findNode(result.document, group.id) as GroupNode).maskChildId, mask)
  assert.equal(validateDocument(result.document).ok, true)

  const scene = buildScene(result.document)
  assert.equal(scene.shapes.length, 1, 'the mask object itself is not painted')
  const masks = maskLayers(scene.shapes[0])
  assert.equal(masks.length, 1)
  assert.equal(masks[0].kind === 'mask' ? masks[0].id : '', `${group.id}:${mask}`)
  assert.ok(masks[0].kind === 'mask' && Math.abs(masks[0].luma - 0.486) < 0.001, 'luminance of #4f7cff')
  assert.equal(masks[0].kind === 'mask' ? masks[0].invert : null, false)

  const undone = applyCommand(result.document, result.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, group.id) as GroupNode).maskChildId, null)
  assert.equal(maskLayers(buildScene(undone.document).shapes[0]).length, 0)
})

test('inverting the mask is stored and reaches the scene', () => {
  const { document, group, mask } = fixture()
  const inverted = masked(document, group.id, mask, true)
  const node = findNode(inverted, group.id) as GroupNode
  assert.equal(node.maskChildId, mask)
  assert.equal(node.maskInverted, true)
  const invertedMask = maskLayers(buildScene(inverted).shapes[0])[0]
  assert.equal(invertedMask?.kind === 'mask' ? invertedMask.invert : null, true)

  const restored = masked(inverted, group.id, mask, false)
  assert.equal((findNode(restored, group.id) as GroupNode).maskInverted, undefined)
})

test('a non-group, an outsider, a group, and a line are refused as masks', () => {
  const { document, group, mask, content } = fixture()
  assert.equal(applyCommand(document, { type: 'setOpacityMask', groupId: content, maskChildId: mask }).ok, false)

  const outsider = createRect('Outsider', 0, 0, 10, 10)
  const withOutsider = insertNodes(document, document.root.id, 1, [outsider])
  const outsiderResult = applyCommand(withOutsider, {
    type: 'setOpacityMask',
    groupId: group.id,
    maskChildId: outsider.id,
  })
  assert.equal(outsiderResult.ok ? '' : outsiderResult.code, 'invalid-parent')

  let nested = insertNodes(document, group.id, 2, [createGroup('Nested group')])
  const nestedGroup = (findNode(nested, group.id) as GroupNode).children[2]
  const groupResult = applyCommand(nested, {
    type: 'setOpacityMask',
    groupId: group.id,
    maskChildId: nestedGroup.id,
  })
  assert.equal(groupResult.ok ? '' : groupResult.code, 'invalid-parent')

  const line = createRect('A line', 0, 0, 10, 10)
  const withLine = insertNodes(nested, group.id, 3, [{ ...line, type: 'line', from: 'top-left' } as never])
  const lineChild = (findNode(withLine, group.id) as GroupNode).children[3]
  const lineResult = applyCommand(withLine, {
    type: 'setOpacityMask',
    groupId: group.id,
    maskChildId: lineChild.id,
  })
  assert.equal(lineResult.ok ? '' : lineResult.code, 'invalid-parent')

  const text = createText('Mask text', 0, 0, 'Mask')
  const withText = insertNodes(document, group.id, 2, [text])
  const textResult = applyCommand(withText, {
    type: 'setOpacityMask',
    groupId: group.id,
    maskChildId: text.id,
  })
  assert.equal(textResult.ok ? '' : textResult.code, 'invalid-parent')
})

test('the document validator refuses a mask that is not a leaf child', () => {
  const { document, group } = fixture()
  const tampered: Document = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === group.id && child.type === 'group' ? { ...child, maskChildId: 'ghost' } : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
  if (!result.ok) assert.equal(result.issue.code, 'invalid-parent')
})

test('nested masks both reach a descendant, outermost first', () => {
  const { document, group, mask } = fixture()
  const inner = createGroup('Inner group')
  const innerContent = createRect('Inner content', 20, 20, 40, 40)
  const innerMask = createRect('Inner mask', 0, 0, 60, 60)
  let nested = insertNodes(document, group.id, 2, [inner])
  nested = insertNodes(nested, inner.id, 0, [innerContent, innerMask])
  nested = masked(nested, group.id, mask)
  nested = masked(nested, inner.id, innerMask.id)

  const scene = buildScene(nested)
  const leaf = scene.shapes.find((shape) => shape.id === innerContent.id)
  const nestedMasks = maskLayers(leaf)
  assert.equal(nestedMasks.length, 2)
  assert.equal(nestedMasks[0].kind === 'mask' ? nestedMasks[0].id : '', `${group.id}:${mask}`)
  assert.equal(nestedMasks[1].kind === 'mask' ? nestedMasks[1].id : '', `${inner.id}:${innerMask.id}`)
})

test('duplicating a masked group remaps the mask into the copy', () => {
  const { document, group, mask } = fixture()
  const applied = masked(document, group.id, mask)
  const original = findNode(applied, group.id) as GroupNode
  const copy = duplicateSubtree(original) as GroupNode
  assert.notEqual(copy.id, original.id)
  assert.notEqual(copy.maskChildId, mask)
  assert.ok(copy.children.some((child) => child.id === copy.maskChildId))
  const inserted = insertNodes(applied, applied.root.id, 0, [copy])
  assert.equal(validateDocument(inserted).ok, true)
  const scene = buildScene(inserted)
  const copiedContent = copy.children[0]
  assert.equal(maskLayers(scene.shapes.find((shape) => shape.id === copiedContent.id)).length, 1)
})

test('deleting the mask object clears the relationship, and undo restores both', () => {
  const { document, group, mask } = fixture()
  const applied = masked(document, group.id, mask, true)
  const removed = applyCommand(applied, { type: 'removeNodes', nodeIds: [mask] })
  assert.equal(removed.ok, true)
  if (!removed.ok) return
  assert.equal(validateDocument(removed.document).ok, true)
  const cleared = findNode(removed.document, group.id) as GroupNode
  assert.equal(cleared.maskChildId, null)
  assert.equal(cleared.maskInverted, undefined)

  const undone = applyCommand(removed.document, removed.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal(validateDocument(undone.document).ok, true)
  const restored = findNode(undone.document, group.id) as GroupNode
  assert.equal(restored.maskChildId, mask)
  assert.equal(restored.maskInverted, true)
  assert.ok(restored.children.some((child) => child.id === mask))
})

test('moving the mask object out of its group clears the relationship and undo restores it', () => {
  const { document, group, mask } = fixture()
  const applied = masked(document, group.id, mask, true)
  const moved = applyCommand(applied, {
    type: 'moveNode',
    nodeId: mask,
    parentId: applied.root.id,
    index: 0,
  })
  assert.equal(moved.ok, true)
  if (!moved.ok) return
  assert.equal(validateDocument(moved.document).ok, true)
  assert.equal((findNode(moved.document, group.id) as GroupNode).maskChildId, null)

  const undone = applyCommand(moved.document, moved.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal(validateDocument(undone.document).ok, true)
  const restored = findNode(undone.document, group.id) as GroupNode
  assert.equal(restored.maskChildId, mask)
  assert.equal(restored.maskInverted, true)
})

test('a mask survives save and reopen', () => {
  const { document, group, mask } = fixture()
  const applied = masked(document, group.id, mask, true)
  const saved = serializeDocument(applied)
  const reopened = deserializeDocument(saved.manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  const groupNode = findNode(reopened.document, group.id) as GroupNode
  assert.equal(groupNode.maskChildId, mask)
  assert.equal(groupNode.maskInverted, true)
})
