import assert from 'node:assert/strict'
import test from 'node:test'
import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, findNode, insertNodes } from '../src/doc/document.ts'
import { validateDocument } from '../src/doc/validate.ts'
import type { RectNode } from '../src/doc/types.ts'

function fixture() {
  const base = createDocument('Strokes')
  const rect = createRect('Rect', 10, 20, 100, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), id: rect.id }
}

test('a stroke stack stores layers, validates, and clears through its inverse', () => {
  const { document, id } = fixture()
  const layers = [
    { color: '#A94A4A', width: 4, opacity: 1 },
    { color: '#4F7CFF', width: 1, opacity: 0.5 },
  ]
  const applied = applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: layers })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  assert.deepEqual((findNode(applied.document, id) as RectNode).style.strokes, layers)
  assert.equal(validateDocument(applied.document).ok, true)
  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, id) as RectNode).style.strokes, undefined)
})

test('an empty stroke stack and an out-of-range width are refused', () => {
  const { document, id } = fixture()
  assert.equal(applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: [] }).ok, false)
  assert.equal(
    applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: [{ color: '#000000', width: -1, opacity: 1 }] }).ok,
    false,
  )
})

test('a layer keeps its own ends, dashes, alignment, and blend through the command and its inverse', () => {
  const { document, id } = fixture()
  const layers = [
    { color: '#A94A4A', width: 6, opacity: 1, cap: 'round' as const, join: 'bevel' as const, dash: [6, 3], align: 'outside' as const },
    { color: '#4F7CFF', width: 2, opacity: 0.5, cap: 'square' as const, blendMode: 'multiply' as const },
  ]
  const applied = applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: layers })
  assert.equal(applied.ok, true)
  if (!applied.ok) return
  assert.deepEqual((findNode(applied.document, id) as RectNode).style.strokes, layers)
  assert.equal(validateDocument(applied.document).ok, true)

  const undone = applyCommand(applied.document, applied.inverse)
  assert.equal(undone.ok, true)
  if (!undone.ok) return
  assert.equal((findNode(undone.document, id) as RectNode).style.strokes, undefined)
})

test('unusable line styles are refused rather than stored', () => {
  const { document, id } = fixture()
  const base = { color: '#000000', width: 2, opacity: 1 }
  const refused = (layer: Record<string, unknown>, code: string) => {
    const result = applyCommand(document, { type: 'setStrokes', nodeId: id, strokes: [layer as never] })
    assert.equal(result.ok, false, JSON.stringify(layer))
    if (!result.ok) assert.equal(result.code, code, JSON.stringify(layer))
  }
  refused({ ...base, cap: 'tapered' }, 'invalid-index')
  refused({ ...base, join: 'roundish' }, 'invalid-index')
  refused({ ...base, align: 'middle' }, 'invalid-index')
  refused({ ...base, blendMode: 'sharpen' }, 'invalid-index')
  refused({ ...base, dash: [0, 4] }, 'non-finite')
  refused({ ...base, dash: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, 'invalid-index')
  refused({ ...base, width: Number.NaN }, 'invalid-index')
  refused({ ...base, opacity: 1.5 }, 'invalid-index')
})

test('the document validator refuses a stroke stack edited behind the command path', () => {
  const { document, id } = fixture()
  const tampered = {
    ...document,
    root: {
      ...document.root,
      children: document.root.children.map((child) =>
        child.id === id && child.type === 'rect'
          ? { ...child, style: { ...child.style, strokes: [{ color: '#000000', width: 1, opacity: 1, dash: [-2] }] } }
          : child,
      ),
    },
  }
  const result = validateDocument(tampered)
  assert.equal(result.ok, false)
  if (!result.ok) assert.equal(result.issue.code, 'non-finite')
})
