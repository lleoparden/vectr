/**
 * React + Tailwind compiler (Phase 10.1): component-per-layer, deterministic output, warnings for
 * every unsupported mapping.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createGroup, createImage, createPath, createRect, createText, insertNodes } from '../src/doc/document.ts'
import { compileDocument } from '../src/file/react.ts'
import type { Document } from '../src/doc/types.ts'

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
  assert.match(result.code, /className=\"absolute left-\[0px\] top-\[0px\]/)
  assert.match(result.code, /bg-\[#a94a4a\]/)
  assert.match(result.code, /fontSize: 16/)
  assert.match(result.code, /<path /)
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

test('unsupported appearance is warned and never silently invented', () => {
  const base = createDocument('Warnings')
  const rect = createRect('Pattern', 0, 0, 40, 40)
  rect.style.patternId = 'missing-pattern'
  const image = createImage('Photo', 10, 10, 'asset-1', 30, 30)
  const result = compileDocument(insertNodes(base, base.root.id, 0, [rect, image]))
  assert.ok(result.warnings.some((warning) => warning.includes('Pattern fills')))
  assert.ok(result.warnings.some((warning) => warning.includes('asset bytes')))
  assert.match(result.code, /Fidelity warnings:/)
  assert.match(result.code, /src="\.\/assets\/asset-1"/)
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
