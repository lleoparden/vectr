/**
 * Effect Gallery (Phase 7.3): every preset is a valid effect stack, applying one is a single undo
 * entry, and the dialog opens/closes through the workspace.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { effectsProblem } from '../src/doc/effects.ts'
import { EFFECT_PRESETS } from '../src/doc/effectPresets.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { workspaceStore } from '../src/state/workspaceStore.ts'
import { applyEffectPreset, openEffectGallery } from '../src/app/actions.ts'
import type { RectNode } from '../src/doc/types.ts'

test('every gallery preset is a valid, uniquely named effect stack', () => {
  const ids = new Set(EFFECT_PRESETS.map((preset) => preset.id))
  assert.equal(ids.size, EFFECT_PRESETS.length)
  for (const preset of EFFECT_PRESETS) {
    assert.ok(preset.name.length > 0 && preset.description.length > 0)
    assert.equal(effectsProblem(preset.effects), null, preset.id)
  }
})

test('applying a preset replaces the selection’s effects in one undo entry', () => {
  const base = createDocument('Gallery')
  const rect = createRect('Rect', 10, 10, 100, 80)
  documentStore.replaceDocument(insertNodes(base, base.root.id, 0, [rect]))
  documentStore.setSelection([rect.id])

  applyEffectPreset('lift')
  let node = findNode(documentStore.getState().document, rect.id) as RectNode
  assert.deepEqual(node.style.effects?.map((effect) => effect.type), ['dropShadow', 'dropShadow'])
  assert.equal(node.style.effects?.length, 2)
  assert.equal(workspaceStore.getState().effectGalleryOpen, false)

  documentStore.undo()
  node = findNode(documentStore.getState().document, rect.id) as RectNode
  assert.equal(node.style.effects, undefined)
})

test('a preset on a text-only selection changes nothing', () => {
  const base = createDocument('Gallery text')
  const text = createText('Text', 0, 0, 'Hello')
  documentStore.replaceDocument(insertNodes(base, base.root.id, 0, [text]))
  documentStore.setSelection([text.id])
  applyEffectPreset('neon')
  const node = findNode(documentStore.getState().document, text.id)
  assert.ok(node !== null && node.type === 'text')
  assert.equal(node.style.effects, undefined)
})

test('opening the gallery sets the workspace flag, and an unknown preset is a no-op', () => {
  openEffectGallery()
  assert.equal(workspaceStore.getState().effectGalleryOpen, true)
  workspaceStore.setEffectGalleryOpen(false)
  applyEffectPreset('does-not-exist')
  assert.equal(workspaceStore.getState().effectGalleryOpen, false)
})
