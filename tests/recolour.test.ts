/**
 * Recolour Artwork (Phase 7.5): pure HSL shifting, the style mapping, and the one-entry action.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, insertNodes } from '../src/doc/document.ts'
import { recolourStyle } from '../src/doc/recolour.ts'
import { fromHsl, recolourHex, toHsl } from '../src/geom/color.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { workspaceStore } from '../src/state/workspaceStore.ts'
import { openRecolourDialog, recolourSelection } from '../src/app/actions.ts'
import type { RectNode, Style } from '../src/doc/types.ts'

test('HSL conversion and the shift map a colour predictably', () => {
  assert.deepEqual(toHsl('#ff0000'), { h: 0, s: 1, l: 0.5 })
  assert.equal(recolourHex('#ff0000', { hue: 120, saturation: 100, lightness: 0 }), '#00ff00')
  assert.equal(recolourHex('#ff0000', { hue: 0, saturation: 0, lightness: 0 }), '#808080')
  assert.equal(recolourHex('#ff0000', { hue: 0, saturation: 100, lightness: 100 }), '#ffffff')
  assert.equal(recolourHex('#ff0000', { hue: 0, saturation: 100, lightness: -100 }), '#000000')
  assert.equal(recolourHex('#ff0000', { hue: 0, saturation: 50, lightness: 0 }), '#bf4040')
  const round = fromHsl(toHsl('#4f7cff') ?? { h: 0, s: 0, l: 0 })
  assert.equal(round, '#4f7cff')
})

test('the style mapping reaches fills, strokes, gradients, layers, and effects', () => {
  const style: Style = {
    fill: '#ff0000',
    stroke: { color: '#ff0000', width: 2 },
    opacity: 1,
    blendMode: null,
    gradient: { type: 'linear', stops: [{ offset: 0, color: '#ff0000' }, { offset: 1, color: '#0000ff' }], from: { x: 0, y: 0 }, to: { x: 1, y: 1 } },
    fills: [{ color: '#ff0000', opacity: 0.5, blendMode: null, gradient: { type: 'linear', stops: [{ offset: 0, color: '#ff0000' }, { offset: 1, color: '#ffffff' }], from: { x: 0, y: 0 }, to: { x: 1, y: 1 } } }],
    strokes: [{ color: '#00ff00', width: 1 }],
    effects: [{ type: 'dropShadow', x: 1, y: 1, blur: 2, color: '#0000ff', opacity: 0.5 }],
  }
  const shifted = recolourStyle(style, { hue: 120, saturation: 100, lightness: 0 })
  assert.equal(shifted.fill, '#00ff00')
  assert.equal(shifted.stroke?.color, '#00ff00')
  assert.equal(shifted.gradient?.stops[0]?.color, '#00ff00')
  assert.equal(shifted.gradient?.stops[1]?.color, '#ff0000')
  assert.equal(shifted.fills?.[0]?.color, '#00ff00')
  assert.equal(shifted.fills?.[0]?.gradient?.stops[1]?.color, '#ffffff')
  assert.equal(shifted.strokes?.[0]?.color, '#0000ff')
  assert.equal(shifted.effects?.[0]?.type === 'dropShadow' ? shifted.effects[0].color : null, '#ff0000')
  assert.equal(style.fill, '#ff0000', 'the input style is not mutated')
})

test('a pattern-filled style is left unchanged', () => {
  const style: Style = {
    fill: '#ff0000',
    stroke: null,
    opacity: 1,
    blendMode: null,
    patternId: 'pattern-1',
  }
  assert.equal(recolourStyle(style, { hue: 120, saturation: 100, lightness: 0 }), style)
})

test('the action recolours the selection in one undo entry', () => {
  const base = createDocument('Recolour')
  const rect = createRect('Rect', 10, 10, 100, 80)
  rect.style.fill = '#ff0000'
  rect.style.stroke = { color: '#ff0000', width: 2 }
  rect.style.effects = [{ type: 'glow', radius: 8, color: '#ff0000', opacity: 0.5 }]
  documentStore.replaceDocument(insertNodes(base, base.root.id, 0, [rect]))
  documentStore.setSelection([rect.id])

  assert.equal(recolourSelection({ hue: 120, saturation: 100, lightness: 0 }), true)
  let node = documentStore.getState().document.root.children[0] as RectNode
  assert.equal(node.style.fill, '#00ff00')
  assert.equal(node.style.stroke?.color, '#00ff00')
  assert.equal(node.style.effects?.[0]?.type === 'glow' ? node.style.effects[0].color : null, '#00ff00')

  documentStore.undo()
  node = documentStore.getState().document.root.children[0] as RectNode
  assert.equal(node.style.fill, rect.style.fill)
  assert.equal(node.style.stroke?.color, '#ff0000')
})

test('identity, patterns, and locked artwork are refused without changing the document', () => {
  const base = createDocument('Recolour refusals')
  const rect = createRect('Rect', 10, 10, 100, 80)
  documentStore.replaceDocument(insertNodes(base, base.root.id, 0, [rect]))
  documentStore.setSelection([rect.id])
  assert.equal(recolourSelection({ hue: 0, saturation: 100, lightness: 0 }), false)

  const patterned = applyCommand(documentStore.getState().document, {
    type: 'addPattern',
    pattern: { id: 'p', name: 'P', motif: 'dots', foreground: '#ff0000', background: '#ffffff', scale: 12 },
  })
  assert.equal(patterned.ok, true)
  if (patterned.ok) {
    const withPattern = applyCommand(patterned.document, {
      type: 'setStyle',
      nodeId: rect.id,
      style: { ...(patterned.document.root.children[0] as RectNode).style, patternId: 'p' },
    })
    assert.equal(withPattern.ok, true)
    if (withPattern.ok) {
      documentStore.replaceDocument(withPattern.document)
      documentStore.setSelection([rect.id])
      assert.equal(recolourSelection({ hue: 120, saturation: 100, lightness: 0 }), false)
    }
  }

  const unlocked = documentStore.getState().document
  const locked = applyCommand(unlocked, { type: 'setFlags', nodeId: rect.id, locked: true, hidden: false })
  assert.equal(locked.ok, true)
  if (locked.ok) {
    documentStore.replaceDocument(locked.document)
    documentStore.setSelection([rect.id])
    assert.equal(recolourSelection({ hue: 120, saturation: 100, lightness: 0 }), false)
  }
})

test('the dialog opens through the workspace', () => {
  openRecolourDialog()
  assert.equal(workspaceStore.getState().recolourOpen, true)
  workspaceStore.setRecolourOpen(false)
})
