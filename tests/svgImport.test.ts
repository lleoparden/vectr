/**
 * SVG import (Phase 8.2): the strict document mapping, warnings for unsupported features, and the
 * export/import round trip on the supported subset.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { svgToDocument } from '../src/file/svgImport.ts'
import { documentToSvg } from '../src/file/svg.ts'
import { createDocument, createRect, insertNodes } from '../src/doc/document.ts'
import type { GroupNode, PathNode, RectNode } from '../src/doc/types.ts'

const SVG = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff0000"/>
      <stop offset="1" stop-color="#0000ff"/>
    </linearGradient>
  </defs>
  <g opacity="0.5" transform="translate(10 20)">
    <rect x="0" y="0" width="50" height="30" fill="url(#g)" stroke="#000000" stroke-width="2"/>
    <circle cx="80" cy="20" r="10" fill="#00ff00"/>
  </g>
  <path d="M 0 0 L 20 0 L 20 20 Z" fill="none" stroke="#000000" stroke-width="1"/>
  <text x="10" y="120" font-size="12" fill="#123456">Hello</text>
</svg>`

test('SVG import maps the supported vector subset to editable nodes', () => {
  const result = svgToDocument(SVG, 'Imported')
  assert.equal(result.ok, true)
  if (!result.ok) return
  assert.deepEqual(result.warnings, [])
  assert.equal(result.document.name, 'Imported')
  assert.equal(result.document.artboards[0]?.width, 200)
  assert.equal(result.document.artboards[0]?.height, 150)
  const group = result.document.root.children[0]
  assert.ok(group !== undefined && group.type === 'group')
  if (group === undefined || group.type !== 'group') return
  assert.equal((group as GroupNode).opacity, 0.5)
  assert.equal(group.transform.x, 10)
  assert.equal(group.transform.y, 20)
  assert.equal(group.children.length, 2)
  const rect = group.children[0]
  assert.ok(rect !== undefined && rect.type === 'rect')
  if (rect === undefined || rect.type !== 'rect') return
  assert.equal((rect as RectNode).width, 50)
  assert.equal((rect as RectNode).style.gradient?.type, 'linear')
  assert.equal((rect as RectNode).style.stroke?.color, '#000000')
  const circle = group.children[1]
  assert.ok(circle !== undefined && circle.type === 'ellipse')
  assert.equal(circle?.type === 'ellipse' ? circle.width : 0, 20)

  const path = result.document.root.children[1]
  assert.ok(path !== undefined && path.type === 'path')
  if (path !== undefined && path.type === 'path') {
    assert.equal((path as PathNode).closed, true)
    assert.equal((path as PathNode).style.fillOpacity, 0)
  }
  const text = result.document.root.children[2]
  assert.ok(text !== undefined && text.type === 'text')
  assert.equal(text?.type === 'text' ? text.text : '', 'Hello')
  assert.equal(text?.type === 'text' ? text.style.fill : '', '#123456')
})

test('SVG import refuses unsupported features with named warnings', () => {
  const image = svgToDocument('<svg width="10" height="10"><image href="a.png"/></svg>')
  assert.equal(image.ok, true)
  if (image.ok) assert.match(image.warnings.join(' '), /<image>/)

  const arc = svgToDocument('<svg width="10" height="10"><path d="M 0 0 A 5 5 0 0 1 10 10"/></svg>')
  assert.equal(arc.ok, true)
  if (arc.ok) assert.match(arc.warnings.join(' '), /arc path commands/)

  const matrix = svgToDocument('<svg width="10" height="10"><g transform="matrix(1 0 0 1 0 0)"/></svg>')
  assert.equal(matrix.ok, true)
  if (matrix.ok) assert.match(matrix.warnings.join(' '), /matrix/)
})

test('malformed SVG is refused with a reason', () => {
  const result = svgToDocument('<svg><rect></svg>')
  assert.equal(result.ok, false)
  if (!result.ok) assert.match(result.message, /Mismatched/)
})

test('the supported export subset imports back into the document', () => {
  const base = createDocument('Round trip')
  const rect = createRect('Rect', 10, 20, 30, 40)
  rect.style.fill = '#ff0000'
  const document = insertNodes(base, base.root.id, 0, [rect])
  const svg = documentToSvg(document)
  const imported = svgToDocument(svg, 'Round trip')
  assert.equal(imported.ok, true)
  if (!imported.ok) return
  assert.deepEqual(imported.warnings, [])
  assert.equal(imported.document.root.children.length, 1)
  const shape = imported.document.root.children[0]
  assert.equal(shape?.type, 'rect')
  assert.equal(shape?.type === 'rect' ? shape.style.fill : '', '#ff0000')
})
