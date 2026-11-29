/**
 * Pattern swatches and fills (Phase 7.4): document pattern data, the fill reference, the resolved
 * scene, persistence, and the Appearance actions.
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
import { newPatternFromSelection, setSelectionPattern, updatePattern } from '../src/app/actions.ts'
import type { Document, Pattern, RectNode } from '../src/doc/types.ts'

const dots: Pattern = {
  id: 'pattern-dots',
  name: 'Dots',
  motif: 'dots',
  foreground: '#a94a4a',
  background: '#f3eee8',
  scale: 12,
}

function fixture(): { document: Document; rect: string } {
  const base = createDocument('Pattern')
  const rect = createRect('Rect', 10, 10, 120, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), rect: rect.id }
}

function withPattern(document: Document, pattern: Pattern): Document {
  const added = applyCommand(document, { type: 'addPattern', pattern })
  assert.equal(added.ok, true, added.ok ? '' : added.message)
  return added.ok ? added.document : document
}

function filled(document: Document, nodeId: string, patternId: string | undefined): Document {
  const node = findNode(document, nodeId) as RectNode
  const result = applyCommand(document, {
    type: 'setStyle',
    nodeId,
    style: { ...node.style, patternId },
  })
  assert.equal(result.ok, true)
  return result.ok ? result.document : document
}

test('a pattern is document data with a round-trip inverse and a unique id', () => {
  const { document } = fixture()
  const added = applyCommand(document, { type: 'addPattern', pattern: dots })
  assert.equal(added.ok, true)
  if (!added.ok) return
  assert.equal(added.document.patterns?.length, 1)
  assert.equal(applyCommand(added.document, { type: 'addPattern', pattern: dots }).ok, false)
  assert.equal(applyCommand(added.document, { type: 'addPattern', pattern: { ...dots, id: 'pattern-bad', scale: 1 } }).ok, false)
  const undone = applyCommand(added.document, added.inverse)
  assert.equal(undone.ok, true)
  if (undone.ok) assert.equal(undone.document.patterns?.length, 0)
})

test('editing a pattern updates every use and its inverse restores the definition', () => {
  const { document, rect } = fixture()
  const patterned = filled(withPattern(document, dots), rect, dots.id)
  const edited = applyCommand(patterned, { type: 'setPattern', patternId: dots.id, foreground: '#4f7cff', scale: 18 })
  assert.equal(edited.ok, true)
  if (!edited.ok) return
  const pattern = edited.document.patterns?.[0]
  assert.equal(pattern?.foreground, '#4f7cff')
  assert.equal(pattern?.scale, 18)
  const undone = applyCommand(edited.document, edited.inverse)
  assert.equal(undone.ok, true)
  if (undone.ok) assert.equal(undone.document.patterns?.[0]?.foreground, dots.foreground)
})

test('a pattern used by artwork cannot be removed, but an unused one can', () => {
  const { document, rect } = fixture()
  const withDots = withPattern(document, dots)
  assert.equal(applyCommand(withDots, { type: 'removePattern', patternId: dots.id }).ok, true)
  const patterned = filled(withDots, rect, dots.id)
  assert.equal(applyCommand(patterned, { type: 'removePattern', patternId: dots.id }).ok, false)
  const cleared = filled(patterned, rect, undefined)
  assert.equal(applyCommand(cleared, { type: 'removePattern', patternId: dots.id }).ok, true)
})

test('the validator refuses an absent pattern reference and a pattern on text', () => {
  const { document, rect } = fixture()
  assert.equal(validateDocument(filled(document, rect, 'missing')).ok, false)

  const withDots = withPattern(document, dots)
  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(withDots, withDots.root.id, 1, [text])
  const textNode = findNode(withText, text.id)
  assert.ok(textNode !== null && textNode.type === 'text')
  const result = applyCommand(withText, {
    type: 'setStyle',
    nodeId: text.id,
    style: { ...textNode.style, patternId: dots.id },
  })
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(validateDocument(result.document).ok, false)
})

test('the scene resolves the pattern and the signature repaints when it changes', () => {
  const { document, rect } = fixture()
  const patterned = filled(withPattern(document, dots), rect, dots.id)
  const scene = buildScene(patterned)
  assert.equal(scene.shapes[0].pattern?.id, dots.id)
  assert.equal(scene.shapes[0].pattern?.motif, 'dots')
  const base = contentSignature(buildScene(document).shapes)
  const changed = contentSignature(scene.shapes)
  assert.notEqual(base, changed)
  const edited = applyCommand(patterned, { type: 'setPattern', patternId: dots.id, motif: 'checks' })
  assert.equal(edited.ok, true)
  if (edited.ok) assert.notEqual(changed, contentSignature(buildScene(edited.document).shapes))
})

test('patterns survive save and reopen', () => {
  const { document, rect } = fixture()
  const patterned = filled(withPattern(document, dots), rect, dots.id)
  const reopened = deserializeDocument(serializeDocument(patterned).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.equal(reopened.document.patterns?.[0]?.motif, 'dots')
  assert.equal((findNode(reopened.document, rect) as RectNode).style.patternId, dots.id)
})

test('New pattern creates a swatch and applies it in one undo entry; clearing restores the fill', () => {
  const { document, rect } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([rect])
  newPatternFromSelection()
  let node = findNode(documentStore.getState().document, rect) as RectNode
  const patternId = node.style.patternId
  assert.ok(patternId !== undefined)
  assert.equal(documentStore.getState().document.patterns?.length, 1)
  documentStore.undo()
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.patternId, undefined)
  assert.equal(documentStore.getState().document.patterns?.length, 0)

  newPatternFromSelection()
  const created = documentStore.getState().document.patterns?.[0]
  assert.ok(created !== undefined)
  updatePattern(created.id, { motif: 'grid', scale: 24 })
  assert.equal(documentStore.getState().document.patterns?.[0]?.motif, 'grid')
  assert.equal(documentStore.getState().document.patterns?.[0]?.scale, 24)
  setSelectionPattern(null)
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.patternId, undefined)
})
