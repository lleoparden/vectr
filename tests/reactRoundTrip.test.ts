/**
 * Export preview round trip (Phase 10.3): the reader must rebuild the emitted TSX and agree with
 * the source document, and it must catch a changed value instead of trusting its own output.
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  createDocument,
  createGroup,
  createImage,
  createPath,
  createRect,
  createText,
  insertNodes,
} from '../src/doc/document.ts'
import { compileDocument } from '../src/file/react.ts'
import { parseReactTsx, roundTripDocument, roundTripTsx } from '../src/file/reactRoundTrip.ts'
import type { AssetRef, Document } from '../src/doc/types.ts'

const ASSET_ID = `sha256-${'d12cbfc4ec79ca42414e91365229975c7f800f391f98fd18d797606eff1f3d81'}`

function assetRef(): AssetRef {
  return { id: ASSET_ID, mimeType: 'image/png', byteLength: 89, width: 8, height: 8 }
}

function corner(x: number, y: number) {
  return { x, y, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false }
}

/** The scene the 0.11.1 evidence file was captured from. */
function evidenceScene(): Document {
  const base = createDocument('Untitled')
  const root = base.root
  const gradientShape = createPath('Gradient bar', 40, 140, [
    corner(0, 0),
    corner(160, 0),
    corner(160, 40),
    corner(0, 40),
  ], { closed: true })
  gradientShape.style.gradient = {
    type: 'linear',
    stops: [
      { offset: 0, color: '#a94a4a' },
      { offset: 1, color: '#f3eee8' },
    ],
    from: { x: 0, y: 0 },
    to: { x: 1, y: 0 },
  }
  const clipGroup = createGroup('Clipped card')
  const clipFrame = createRect('Clip frame', 20, 20, 120, 80)
  const clipFill = createRect('Clip fill', 0, 0, 200, 160)
  clipGroup.clipChildId = clipFrame.id
  const image = createImage('react-asset.png', 596, 396, ASSET_ID, 8, 8)
  const withLayers = insertNodes(insertNodes(base, root.id, 0, [gradientShape, clipGroup]), root.id, 2, [image])
  return insertNodes(withLayers, clipGroup.id, 0, [clipFill, clipFrame])
}

/** A document that exercises every comparison branch: group, text, rect, image, path, clip. */
function mixedScene(): Document {
  const base = createDocument('Mixed')
  const group = createGroup('Card')
  const rect = createRect('Card background', 0, 0, 320, 200)
  rect.style.fill = '#a94a4a'
  rect.cornerRadius = 16
  const text = createText('Headline', 20, 30, 'Hello\nVectr')
  text.style.fill = '#f3eee8'
  const image = createImage('Photo', 10, 10, ASSET_ID, 30, 30)
  const clipFrame = createRect('Clip', 0, 0, 100, 100)
  group.clipChildId = clipFrame.id
  const path = createPath('Underline', 0, 0, [corner(20, 100), corner(160, 100)])
  path.style.fillOpacity = 0
  path.style.stroke = { color: '#f3eee8', width: 3 }
  const withGroup = insertNodes(insertNodes(insertNodes(base, base.root.id, 0, [group]), group.id, 0, [rect, text, path, clipFrame]), base.root.id, 1, [image])
  return withGroup
}

test('clean compiler output round trips with no differences', () => {
  const result = roundTripDocument(mixedScene(), { assets: [assetRef()] })
  assert.equal(result.parseError, null)
  assert.ok(result.parsed !== null)
  assert.deepEqual(result.differences, [])
})

test('the 0.11.1 evidence scene still emits the recorded file', () => {
  const compiled = compileDocument(evidenceScene(), { assets: [assetRef()] })
  const evidence = readFileSync(new URL('../docs/evidence/react-assets-0.11.1.tsx', import.meta.url), 'utf8')
    .replace(/\r\n/g, '\n')
  assert.equal(compiled.code, evidence)
  assert.deepEqual(roundTripDocument(evidenceScene(), { assets: [assetRef()] }).differences, [])
})

test('compiler outcomes name the layer and its reasons', () => {
  const base = createDocument('Outcomes')
  const plain = createRect('Plain', 0, 0, 10, 10)
  const pattern = createRect('Pattern', 20, 0, 10, 10)
  pattern.style.patternId = 'missing'
  const rotated = createGroup('Rotated')
  rotated.transform.rotation = 12
  const image = createImage('Missing photo', 0, 20, 'sha256-' + 'f'.repeat(64), 10, 10)
  const document = insertNodes(insertNodes(base, base.root.id, 0, [plain, pattern, rotated]), base.root.id, 2, [image])

  const result = compileDocument(document)
  const byName = new Map(result.outcomes.map((outcome) => [outcome.name, outcome]))
  assert.equal(byName.get('Plain')?.status, 'exact')
  assert.deepEqual(byName.get('Plain')?.reasons, [])
  assert.equal(byName.get('Pattern')?.status, 'approximate')
  assert.ok(byName.get('Pattern')?.reasons.some((reason) => reason.includes('Pattern fills')))
  assert.equal(byName.get('Rotated')?.status, 'approximate')
  assert.ok(byName.get('Rotated')?.reasons.some((reason) => reason.includes('Group rotation')))
  assert.equal(byName.get('Missing photo')?.status, 'omitted')
  assert.ok(byName.get('Missing photo')?.reasons.some((reason) => reason.includes('no exportable asset')))
  assert.equal(result.outcomes[0].name, 'Plain', 'outcomes follow document order')
})

test('the remaining approximations are attributed to the layer that caused them', () => {
  const base = createDocument('Attribution')
  const cropped = createImage('Cropped', 0, 0, ASSET_ID, 20, 20)
  cropped.crop = { x: 0.1, y: 0, width: 0.5, height: 1 }
  const masked = createImage('Masked', 0, 30, ASSET_ID, 20, 20)
  masked.maskAssetId = ASSET_ID
  const pathText = createText('Path text', 0, 60, 'Curve')
  pathText.textPath = { anchors: [corner(0, 0), corner(80, 0)], closed: false }
  const vertical = createText('Vertical', 0, 90, 'Up')
  vertical.orientation = 'vertical'
  const group = createGroup('Mask group')
  const maskedChild = createRect('Masked child', 0, 0, 40, 40)
  group.maskChildId = maskedChild.id
  group.knockout = true
  const document = insertNodes(
    insertNodes(base, base.root.id, 0, [cropped, masked, pathText, vertical, group]),
    group.id,
    0,
    [maskedChild],
  )

  const result = compileDocument(document, { assets: [assetRef()] })
  const byName = new Map(result.outcomes.map((outcome) => [outcome.name, outcome]))
  const expectReason = (name: string, text: string) => {
    const outcome = byName.get(name)
    assert.equal(outcome?.status, 'approximate', `${name} should be approximate`)
    assert.ok(outcome?.reasons.some((reason) => reason.includes(text)), `${name} should name ${text}`)
  }
  expectReason('Cropped', 'cropped')
  expectReason('Masked', 'raster mask')
  expectReason('Path text', 'Text on a path')
  expectReason('Vertical', 'Vertical text')
  expectReason('Mask group', 'Opacity masks')
  expectReason('Mask group', 'Knockout groups')
})

test('a tampered left offset is reported against its component', () => {
  const compiled = compileDocument(evidenceScene(), { assets: [assetRef()] })
  const tampered = compiled.code.replace('left-[40px]', 'left-[41px]')
  const result = roundTripTsx(evidenceScene(), tampered, { assets: [assetRef()] })
  assert.deepEqual(result.differences, [
    { component: 'GradientBar', field: 'left', expected: '40', actual: '41' },
  ])
})

test('a tampered fill, text run, and asset path are all reported', () => {
  const compiled = compileDocument(mixedScene(), { assets: [assetRef()] })
  const tampered = compiled.code
    .replace('bg-[#a94a4a]', 'bg-[#a94a4b]')
    .replace('Hello\\nVectr', 'Hello\\nVecto')
    .replace(/\.\/assets\/[a-f0-9]{64}\.png/, './assets/not-the-asset.png')
  const result = roundTripTsx(mixedScene(), tampered, { assets: [assetRef()] })
  const fields = result.differences.map((difference) => `${difference.component}:${difference.field}`)
  assert.ok(fields.includes('CardBackground:fill'))
  assert.ok(fields.includes('Headline:text'))
  assert.ok(fields.includes('Photo:src'))
})

test('malformed markup is a named parse error, not a crash', () => {
  const parsed = parseReactTsx('export function Drawing() {\n  return (\n    <div>\n  )\n}\n')
  assert.equal(parsed.scene, null)
  assert.match(parsed.error ?? '', /expected|missing/)
  const result = roundTripTsx(evidenceScene(), 'not tsx at all', { assets: [assetRef()] })
  assert.equal(result.parsed, null)
  assert.equal(result.differences.length, 0)
  assert.ok(result.parseError !== null)
})
