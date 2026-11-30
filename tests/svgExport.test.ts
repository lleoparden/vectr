/**
 * SVG export (Phase 8): pure document-to-SVG mapping and its documented fidelity limits.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createEllipse, createGroup, createPath, createRect, createText, insertNodes } from '../src/doc/document.ts'
import { documentToSvg } from '../src/file/svg.ts'
import type { Document } from '../src/doc/types.ts'

function fixture(): Document {
  const base = createDocument('Export & <test>')
  const rect = createRect('R & <ect>', 10, 20, 30, 40)
  rect.style.fill = '#ff0000'
  rect.style.stroke = { color: '#000000', width: 2 }
  const group = createGroup('Group')
  group.opacity = 0.5
  const ellipse = createEllipse('Ellipse', 50, 20, 40, 20)
  ellipse.style.gradient = {
    type: 'linear',
    stops: [{ offset: 0, color: '#ff0000' }, { offset: 1, color: '#0000ff' }],
    from: { x: 0, y: 0 },
    to: { x: 1, y: 1 },
  }
  const path = createPath('Curve', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 10, outY: 0, smooth: false },
    { x: 40, y: 40, inX: -5, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  const text = createText('Label', 0, 0, 'A & B')
  const hidden = createRect('Hidden', 0, 0, 10, 10)
  hidden.hidden = true
  let document = insertNodes(base, base.root.id, 0, [rect, group, path, text, hidden])
  document = insertNodes(document, group.id, 0, [ellipse])
  return document
}

test('SVG export writes the artboard viewport, groups, geometry, gradients, and text', () => {
  const svg = documentToSvg(fixture())
  assert.match(svg, /^<\?xml/)
  assert.match(svg, /viewBox="0 0 1200 800"/)
  assert.match(svg, /<rect[^>]*width="30"/)
  assert.match(svg, /fill="#ff0000"/)
  assert.match(svg, /<g[^>]*opacity="0.5"/)
  assert.match(svg, /<ellipse[^>]*rx="20"/)
  assert.match(svg, /<linearGradient/)
  assert.match(svg, /<path[^>]*d="M 0 0 C 10 0 35 40 40 40"/)
  assert.match(svg, /<text[^>]*>A &amp; B<\/text>/)
  assert.doesNotMatch(svg, /Hidden/)
})

test('SVG export uses the requested artboard offset and dimensions', () => {
  const document = fixture()
  document.artboards = [{ id: 'board', name: 'Board', x: 100, y: 50, width: 200, height: 150 }]
  const svg = documentToSvg(document, { artboardId: 'board' })
  assert.match(svg, /width="200" height="150" viewBox="0 0 200 150"/)
  assert.match(svg, /<g transform="translate\(-100 -50\)">/)
})

test('SVG export omits images with an explicit comment rather than inventing them', () => {
  const document = fixture()
  const image = {
    ...createRect('Photo', 0, 0, 10, 10),
    type: 'image' as const,
    assetId: 'asset-1',
    crop: { x: 0, y: 0, width: 1, height: 1 },
    maskAssetId: null,
  }
  const withImage = insertNodes(document, document.root.id, 1, [image])
  const svg = documentToSvg(withImage)
  assert.match(svg, /<!-- image Photo omitted by SVG export -->/)
})
