/**
 * React + Tailwind compiler (Phase 10): component-per-layer, deterministic output, image assets,
 * SVG gradients, clipping masks, and warnings for every unsupported mapping.
 */

import assert from 'node:assert/strict'
import test from 'node:test'
import { DiagnosticCategory, JsxEmit, ModuleKind, transpileModule } from 'typescript'

import {
  createDocument,
  createGroup,
  createImage,
  createPath,
  createPolygon,
  createRect,
  createText,
  insertNodes,
} from '../src/doc/document.ts'
import { assetFileName, compileDocument } from '../src/file/react.ts'
import type { AssetRef, Document } from '../src/doc/types.ts'

const HASH = 'a'.repeat(64)
const ASSET_ID = `sha256-${HASH}`

function assetRef(id = ASSET_ID, mimeType = 'image/png'): AssetRef {
  return { id, mimeType, byteLength: 128, width: 32, height: 32 }
}

function fixture(): Document {
  const base = createDocument('Poster')
  const group = createGroup('Card')
  const rect = createRect('Card background', 0, 0, 320, 200)
  rect.style.fill = '#a94a4a'
  rect.cornerRadius = 16
  const text = createText('Headline', 20, 30, 'Hello\nVectr')
  text.style.fill = '#f3eee8'
  const path = createPath('Underline', 0, 0, [
    { x: 20, y: 100, inX: 0, inY: 0, outX: 20, outY: -10, smooth: false },
    { x: 160, y: 100, inX: -20, inY: 10, outX: 0, outY: 0, smooth: false },
  ])
  path.style.fillOpacity = 0
  path.style.stroke = { color: '#f3eee8', width: 3 }
  return insertNodes(
    insertNodes(insertNodes(base, base.root.id, 0, [group]), group.id, 0, [rect, text, path]),
    group.id,
    3,
    [],
  )
}

test('compiles one exported component per layer and composes the tree', () => {
  const result = compileDocument(fixture())
  assert.match(result.code, /export function Drawing\(\)/)
  assert.match(result.code, /export function Card\(\)/)
  assert.match(result.code, /export function CardBackground\(\)/)
  assert.match(result.code, /export function Headline\(\)/)
  assert.match(result.code, /export function Underline\(\)/)
  assert.match(result.code, /<CardBackground \/>/)
  assert.match(result.code, /<Headline \/>/)
  assert.match(result.code, /className="absolute left-\[0px\] top-\[0px\]/)
  assert.match(result.code, /bg-\[#a94a4a\]/)
  assert.match(result.code, /fontSize: 16/)
  assert.match(result.code, /<path /)
  assert.deepEqual(result.assets, [])
  assert.deepEqual(result.missingAssets, [])
})

test('names are deterministic and collisions get stable suffixes', () => {
  const base = createDocument('Names')
  const first = createRect('Same name', 0, 0, 10, 10)
  const second = createRect('Same name', 20, 0, 10, 10)
  const result = compileDocument(insertNodes(base, base.root.id, 0, [first, second]))
  assert.match(result.code, /export function SameName\(\)/)
  assert.match(result.code, /export function SameName2\(\)/)
  assert.equal(result.components.filter((name) => name.startsWith('SameName')).length, 2)
})

test('unsupported appearance is warned and image assets are referenced with a real name', () => {
  const base = createDocument('Warnings')
  const rect = createRect('Pattern', 0, 0, 40, 40)
  rect.style.patternId = 'missing-pattern'
  const image = createImage('Photo', 10, 10, ASSET_ID, 30, 30)
  const result = compileDocument(insertNodes(base, base.root.id, 0, [rect, image]), { assets: [assetRef()] })
  assert.ok(result.warnings.some((warning) => warning.includes('Pattern fills')))
  assert.ok(!result.warnings.some((warning) => warning.includes('asset bytes')))
  assert.match(result.code, /Fidelity warnings:/)
  assert.match(result.code, new RegExp(`src="\\.\\/assets\\/${HASH}\\.png"`))
  assert.deepEqual(result.assets, [{ assetId: ASSET_ID, fileName: `${HASH}.png`, mimeType: 'image/png' }])
  assert.deepEqual(result.missingAssets, [])
})

test('a plain rect compiles to a positioned Tailwind div with effects and opacity', () => {
  const base = createDocument('Simple')
  const rect = createRect('Box', 10, 20, 30, 40)
  rect.style.fill = '#112233'
  rect.style.opacity = 0.5
  rect.style.effects = [{ type: 'dropShadow', x: 2, y: 3, blur: 4, color: '#000000', opacity: 0.4 }]
  const result = compileDocument(insertNodes(base, base.root.id, 0, [rect]))
  assert.match(result.code, /export function Box\(\)/)
  assert.match(result.code, /opacity: 0.5/)
  assert.match(result.code, /boxShadow: "2px 3px 4px rgba\(0, 0, 0, 0.4\)"/)
})

test('SVG shapes paint their fill and stroke gradients instead of falling back', () => {
  const base = createDocument('Gradients')
  const path = createPath('Stroke', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 10, outY: 0, smooth: false },
    { x: 80, y: 40, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  path.style.gradient = {
    type: 'linear',
    stops: [
      { offset: 0, color: '#a94a4a' },
      { offset: 1, color: '#f3eee8' },
    ],
    from: { x: 0, y: 0 },
    to: { x: 1, y: 1 },
  }
  const polygon = createPolygon('Tile', 0, 0, 60, 60, 6)
  polygon.style.gradient = {
    type: 'radial',
    stops: [
      { offset: 0, color: '#ffffff' },
      { offset: 1, color: '#000000' },
    ],
    from: { x: 0.5, y: 0.5 },
    to: { x: 1, y: 0.5 },
  }
  const result = compileDocument(insertNodes(base, base.root.id, 0, [path, polygon]))
  assert.match(result.code, /<linearGradient id="paint-Stroke"/)
  assert.match(result.code, /fill="url\(#paint-Stroke\)"/)
  assert.match(result.code, /stopColor="#a94a4a"/)
  assert.ok(!result.code.includes('stop-color='))
  assert.match(result.code, /<radialGradient id="paint-Tile"/)
  assert.match(result.code, /fill="url\(#paint-Tile\)"/)
  assert.ok(!result.warnings.some((warning) => warning.includes('Path gradients')))
  assert.ok(!result.warnings.some((warning) => warning.includes('fall back')))
})

test('a stroke-layer gradient becomes a URL paint with its layer opacity', () => {
  const base = createDocument('Stroke gradient')
  const rect = createRect('Bar', 0, 0, 80, 20)
  rect.style.fills = []
  rect.style.strokes = [
    {
      color: '#112233',
      width: 4,
      opacity: 0.5,
      gradient: {
        type: 'linear',
        stops: [
          { offset: 0, color: '#a94a4a' },
          { offset: 1, color: '#f3eee8' },
        ],
        from: { x: 0, y: 0 },
        to: { x: 1, y: 0 },
      },
    },
  ]
  const path = createPath('Line', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
    { x: 60, y: 0, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  path.style.strokes = rect.style.strokes
  const result = compileDocument(insertNodes(base, base.root.id, 0, [rect, path]))
  assert.match(result.code, /<linearGradient id="stroke-Line"/)
  assert.match(result.code, /stroke="url\(#stroke-Line\)" strokeWidth="4" strokeOpacity="0.5"/)
  assert.ok(result.warnings.some((warning) => warning.includes('Box stroke gradients')))
})

test('a group clipping mask becomes a clipPath and the clip child is not painted', () => {
  const base = createDocument('Clip')
  const group = createGroup('Card')
  const fill = createRect('Filled area', 0, 0, 200, 120)
  const clip = createRect('Clip shape', 40, 20, 80, 60)
  clip.cornerRadius = 8
  group.clipChildId = clip.id
  const document = insertNodes(
    insertNodes(insertNodes(base, base.root.id, 0, [group]), group.id, 0, [fill, clip]),
    group.id,
    2,
    [],
  )
  const result = compileDocument(document)
  assert.match(result.code, /<clipPath id="clip-Card"><rect width="80" height="60" rx="8" transform="translate\(40 20\)" \/><\/clipPath>/)
  assert.match(result.code, /clipPath: "url\(#clip-Card\)"/)
  assert.ok(!result.components.includes('ClipShape'))
  assert.ok(!result.code.includes('export function ClipShape'))
  assert.ok(!result.warnings.some((warning) => warning.includes('Clipping masks')))
})

test('a nested clipping mask keeps its own local coordinates', () => {
  const base = createDocument('Nested clip')
  const outer = createGroup('Outer')
  const inner = createGroup('Inner')
  const fill = createRect('Fill', 0, 0, 100, 100)
  const clip = createRect('Inner clip', 10, 10, 40, 40)
  inner.clipChildId = clip.id
  const document = insertNodes(
    insertNodes(
      insertNodes(insertNodes(base, base.root.id, 0, [outer]), outer.id, 0, [inner]),
      inner.id,
      0,
      [fill, clip],
    ),
    inner.id,
    2,
    [],
  )
  const result = compileDocument(document)
  assert.match(result.code, /<clipPath id="clip-Inner"><rect width="40" height="40" transform="translate\(10 10\)" \/><\/clipPath>/)
  assert.match(result.code, /clipPath: "url\(#clip-Inner\)"/)
  assert.equal((result.code.match(/clipPath id=/g) ?? []).length, 1)
})

test('a missing asset descriptor is reported, not guessed', () => {
  const base = createDocument('Missing')
  const image = createImage('Photo', 0, 0, 'asset-1', 20, 20)
  const result = compileDocument(insertNodes(base, base.root.id, 0, [image]))
  assert.deepEqual(result.assets, [])
  assert.deepEqual(result.missingAssets, ['asset-1'])
  assert.ok(result.warnings.some((warning) => warning.includes('no exportable asset descriptor')))
  assert.ok(!result.code.includes('src='))
  assert.match(result.code, /bg-\[#cccccc\]/)
})

test('crop and raster masks are named instead of silently ignored', () => {
  const base = createDocument('Image limits')
  const image = createImage('Photo', 0, 0, ASSET_ID, 20, 20)
  image.crop = { x: 0.1, y: 0.2, width: 0.5, height: 0.6 }
  image.maskAssetId = ASSET_ID
  const result = compileDocument(insertNodes(base, base.root.id, 0, [image]), { assets: [assetRef()] })
  assert.ok(result.warnings.some((warning) => warning.includes('is cropped')))
  assert.ok(result.warnings.some((warning) => warning.includes('raster mask')))
})

test('the same document compiles to identical code and asset lists', () => {
  const base = createDocument('Repeat')
  const image = createImage('Photo', 0, 0, ASSET_ID, 20, 20)
  const document = insertNodes(base, base.root.id, 0, [image])
  const first = compileDocument(document, { assets: [assetRef()] })
  const second = compileDocument(document, { assets: [assetRef()] })
  assert.equal(first.code, second.code)
  assert.deepEqual(first.assets, second.assets)
  assert.deepEqual(first.warnings, second.warnings)
})

test('the generated TSX is syntactically valid JSX', () => {
  const base = createDocument('Parse')
  const image = createImage('Photo', 0, 0, ASSET_ID, 20, 20)
  const group = createGroup('Card')
  const gradient = createRect('Gradient', 0, 0, 60, 60)
  gradient.style.gradient = {
    type: 'linear',
    stops: [
      { offset: 0, color: '#a94a4a' },
      { offset: 1, color: '#f3eee8' },
    ],
    from: { x: 0, y: 0 },
    to: { x: 1, y: 1 },
  }
  const clip = createRect('Clip', 4, 4, 20, 20)
  group.clipChildId = clip.id
  const document = insertNodes(
    insertNodes(insertNodes(base, base.root.id, 0, [image, group]), group.id, 0, [gradient, clip]),
    group.id,
    2,
    [],
  )
  const result = compileDocument(document, { assets: [assetRef()] })
  const parsed = transpileModule(result.code, {
    compilerOptions: { jsx: JsxEmit.ReactJSX, module: ModuleKind.ESNext },
    reportDiagnostics: true,
  })
  const errors = (parsed.diagnostics ?? []).filter((diagnostic) => diagnostic.category === DiagnosticCategory.Error)
  assert.deepEqual(
    errors.map((diagnostic) => diagnostic.messageText),
    [],
  )
})

test('asset names are content-addressed and MIME-checked', () => {
  assert.equal(assetFileName(ASSET_ID, 'image/png'), `${HASH}.png`)
  assert.equal(assetFileName(`sha256-${HASH.toUpperCase()}`, 'image/jpeg'), `${HASH}.jpg`)
  assert.equal(assetFileName('asset-1', 'image/png'), null)
  assert.equal(assetFileName(ASSET_ID, 'image/gif'), null)
  assert.equal(assetFileName(`sha256-${'z'.repeat(64)}`, 'image/png'), null)
  assert.equal(assetFileName('sha256-../../etc/passwd', 'image/png'), null)
})
