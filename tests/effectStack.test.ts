/**
 * The reorderable effect stack (Phase 7.1): multiple shadows and glows with paint order, one object
 * blur, shared validation, and the Appearance actions that edit one effect.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { contentSignature } from '../src/render/signature.ts'
import { buildScene } from '../src/render/scene.ts'
import { documentStore } from '../src/state/documentStore.ts'
import {
  addSelectionEffect,
  moveEffect,
  removeEffect,
  toggleSelectionBlur,
  toggleSelectionGlow,
  toggleSelectionShadow,
  updateEffect,
} from '../src/app/actions.ts'
import type { DropShadow, Effect, Glow, RectNode } from '../src/doc/types.ts'

const SHADOW: DropShadow = { type: 'dropShadow', x: 4, y: 6, blur: 8, color: '#000000', opacity: 0.4 }
const GLOW: Glow = { type: 'glow', radius: 14, color: '#E07C7B', opacity: 0.6 }

function fixture(): { document: ReturnType<typeof createDocument>; id: string } {
  const base = createDocument('Effect stack')
  const rect = createRect('Rect', 10, 20, 100, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), id: rect.id }
}

function stored(document: ReturnType<typeof createDocument>, id: string): Effect[] | undefined {
  return (findNode(document, id) as RectNode).style.effects
}

test('multiple shadows and glows keep their order through the command and its inverse', () => {
  const { document, id } = fixture()
  const effects: Effect[] = [{ ...SHADOW }, { ...GLOW }, { ...SHADOW, x: 12, opacity: 0.2 }]
  const applied = applyCommand(document, { type: 'setEffects', nodeId: id, effects })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  assert.deepEqual(stored(applied.document, id), effects)
  assert.equal(validateDocument(applied.document).ok, true)
  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal(stored(undone.document, id), undefined)
})

test('a second blur, more than eight effects, and unusable values are refused', () => {
  const { document, id } = fixture()
  const tooMany = Array.from({ length: 9 }, (_, index) => ({ ...SHADOW, x: index }))
  assert.equal(applyCommand(document, { type: 'setEffects', nodeId: id, effects: tooMany }).ok, false)
  assert.equal(
    applyCommand(document, { type: 'setEffects', nodeId: id, effects: [SHADOW, { type: 'blur', radius: 4 }, { type: 'blur', radius: 8 }] }).ok,
    false,
  )
  assert.equal(
    applyCommand(document, { type: 'setEffects', nodeId: id, effects: [{ ...SHADOW, color: 'black' }] }).ok,
    false,
  )
  assert.equal(
    applyCommand(document, { type: 'setEffects', nodeId: id, effects: [{ ...GLOW, opacity: 2 }] }).ok,
    false,
  )
  const line = createRect('Line', 0, 0, 40, 40)
  const withLine = insertNodes(document, document.root.id, 1, [{ ...line, type: 'line', from: 'top-left' } as never])
  assert.equal(applyCommand(withLine, { type: 'setEffects', nodeId: line.id, effects: [SHADOW] }).ok, false)
})

test('the document validator refuses effects a file should not carry', () => {
  const { document, id } = fixture()
  const tampered = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === id && child.type === 'rect'
          ? { ...child, style: { ...child.style, effects: [SHADOW, { type: 'blur', radius: 4 }, { type: 'blur', radius: 8 }] } }
          : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)

  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(document, document.root.id, 1, [text])
  const textEffects = {
    ...withText,
    root: {
      ...withText.root,
      children: withText.root.children.map((child) =>
        child.id === text.id && child.type === 'text' ? { ...child, style: { ...child.style, effects: [SHADOW] } } : child,
      ),
    },
  }
  const textResult = validateDocument(textEffects)
  assert.equal(textResult.ok, false)
  if (!textResult.ok) assert.equal(textResult.issue.code, 'invalid-parent')
})

test('the stack survives save and reopen, and order changes the signature', () => {
  const { document, id } = fixture()
  const effects: Effect[] = [{ ...SHADOW }, { ...GLOW }]
  const applied = applyCommand(document, { type: 'setEffects', nodeId: id, effects })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  const reopened = deserializeDocument(serializeDocument(applied.document).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.deepEqual(stored(reopened.document, id), effects)

  const reversed = applyCommand(applied.document, { type: 'setEffects', nodeId: id, effects: [GLOW, SHADOW] })
  assert.equal(reversed.ok, true)
  if (!reversed.ok) return
  assert.notEqual(
    contentSignature(buildScene(applied.document).shapes),
    contentSignature(buildScene(reversed.document).shapes),
  )
})

test('Appearance adds, edits, reorders, removes, and toggles effects by type', () => {
  const { document, id } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([id])

  addSelectionEffect('dropShadow')
  addSelectionEffect('glow')
  let node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['dropShadow', 'glow'])

  moveEffect(0, 1)
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['glow', 'dropShadow'])

  updateEffect(1, { x: 21 })
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.effects?.[1]?.type === 'dropShadow' ? node.style.effects[1].x : null, 21)

  toggleSelectionShadow()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['glow'])
  toggleSelectionGlow()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.equal(node.style.effects, undefined)

  addSelectionEffect('dropShadow')
  addSelectionEffect('glow')
  toggleSelectionBlur()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['dropShadow', 'glow', 'blur'])
  toggleSelectionBlur()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['dropShadow', 'glow'])

  removeEffect(0)
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['glow'])
  documentStore.undo()
  node = findNode(documentStore.getState().document, id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['dropShadow', 'glow'])
})
