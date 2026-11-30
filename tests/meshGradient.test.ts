/**
 * Mesh gradients (Phase 7.5): grid validation, bilinear sampling, the style/scene mapping,
 * persistence, and the one-entry action.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { applyCommand } from '../src/doc/commands.ts'
import { createDocument, createRect, createText, findNode, insertNodes } from '../src/doc/document.ts'
import { meshColorAt, meshProblem, resizeMesh } from '../src/doc/mesh.ts'
import { validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'
import { buildScene } from '../src/render/scene.ts'
import { contentSignature } from '../src/render/signature.ts'
import { documentStore } from '../src/state/documentStore.ts'
import { setSelectionMesh } from '../src/app/actions.ts'
import type { Document, MeshGradient, RectNode } from '../src/doc/types.ts'

const mesh: MeshGradient = {
  rows: 2,
  columns: 2,
  colors: ['#ff0000', '#00ff00', '#0000ff', '#ffffff'],
}

function fixture(): { document: Document; rect: string } {
  const base = createDocument('Mesh')
  const rect = createRect('Rect', 10, 10, 120, 80)
  return { document: insertNodes(base, base.root.id, 0, [rect]), rect: rect.id }
}

function withMesh(document: Document, nodeId: string, value: MeshGradient | undefined): Document {
  const node = findNode(document, nodeId) as RectNode
  const result = applyCommand(document, { type: 'setStyle', nodeId, style: { ...node.style, mesh: value } })
  assert.equal(result.ok, true)
  return result.ok ? result.document : document
}

test('mesh dimensions and colours are validated', () => {
  assert.equal(meshProblem(mesh), null)
  assert.notEqual(meshProblem({ ...mesh, rows: 1 }), null)
  assert.notEqual(meshProblem({ ...mesh, columns: 7 }), null)
  assert.notEqual(meshProblem({ ...mesh, colors: ['#ff0000'] }), null)
  assert.notEqual(meshProblem({ ...mesh, colors: [...mesh.colors.slice(0, 3), 'red'] }), null)
})

test('bilinear sampling matches corners and the centre', () => {
  assert.deepEqual(meshColorAt(mesh, 0, 0), { r: 255, g: 0, b: 0 })
  assert.deepEqual(meshColorAt(mesh, 1, 0), { r: 0, g: 255, b: 0 })
  assert.deepEqual(meshColorAt(mesh, 0, 1), { r: 0, g: 0, b: 255 })
  assert.deepEqual(meshColorAt(mesh, 1, 1), { r: 255, g: 255, b: 255 })
  assert.deepEqual(meshColorAt(mesh, 0.5, 0.5), { r: 128, g: 128, b: 128 })
})

test('resizing keeps overlapping nodes and fills new ones', () => {
  const larger = resizeMesh(mesh, 3, 3, '#123456')
  assert.equal(larger.colors.length, 9)
  assert.equal(larger.colors[0], '#ff0000')
  assert.equal(larger.colors[1], '#00ff00')
  assert.equal(larger.colors[3], '#0000ff')
  assert.equal(larger.colors[5], '#123456')
})

test('a mesh reaches the scene, changes the signature, and persists', () => {
  const { document, rect } = fixture()
  const styled = withMesh(document, rect, mesh)
  const scene = buildScene(styled)
  assert.deepEqual(scene.shapes[0].mesh, mesh)
  assert.notEqual(contentSignature(buildScene(document).shapes), contentSignature(scene.shapes))

  const reopened = deserializeDocument(serializeDocument(styled).manifest)
  assert.equal(reopened.ok, true)
  if (!reopened.ok) return
  assert.deepEqual((findNode(reopened.document, rect) as RectNode).style.mesh, mesh)
  assert.equal(validateDocument(reopened.document).ok, true)
})

test('the validator refuses a malformed mesh and text use', () => {
  const { document, rect } = fixture()
  assert.equal(validateDocument(withMesh(document, rect, { ...mesh, rows: 1 })).ok, false)

  const text = createText('Text', 0, 0, 'Hello')
  const withText = insertNodes(document, document.root.id, 1, [text])
  const textNode = findNode(withText, text.id)
  assert.ok(textNode !== null && textNode.type === 'text')
  const result = applyCommand(withText, {
    type: 'setStyle',
    nodeId: text.id,
    style: { ...textNode.style, mesh },
  })
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(validateDocument(result.document).ok, false)
})

test('the action sets and clears a mesh in one undo entry', () => {
  const { document, rect } = fixture()
  documentStore.replaceDocument(document)
  documentStore.setSelection([rect])
  assert.equal(setSelectionMesh(mesh), true)
  let node = findNode(documentStore.getState().document, rect) as RectNode
  assert.deepEqual(node.style.mesh, mesh)
  assert.equal(setSelectionMesh(null), true)
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.equal(node.style.mesh, undefined)
  documentStore.undo()
  node = findNode(documentStore.getState().document, rect) as RectNode
  assert.deepEqual(node.style.mesh, mesh)
})
