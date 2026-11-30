/**
 * Import hardening (Phase 9.1): deterministic corrupt-input fuzzing for the untrusted file readers.
 * Parsers must return a refusal, never throw, for any byte sequence the desktop bridge can hand them.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createPath, createRect, createText, insertNodes } from '../src/doc/document.ts'
import { aiToDocument } from '../src/file/ai.ts'
import { documentToPdf } from '../src/file/pdf.ts'
import { pdfToDocument } from '../src/file/pdfImport.ts'
import { svgToDocument } from '../src/file/svgImport.ts'

const SVG = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs><linearGradient id="g"><stop offset="0" stop-color="#ff0000"/><stop offset="1" stop-color="#0000ff"/></linearGradient></defs>
  <g opacity="0.5" transform="translate(10 10)">
    <rect x="5" y="6" width="40" height="30" fill="url(#g)"/>
    <path d="M0 0 C 10 0 20 10 30 30 L 0 30 Z" fill="#00ff00"/>
    <text x="8" y="50" font-size="12">Hello</text>
  </g>
</svg>`

function fixturePdf(): string {
  const base = createDocument('Fuzz')
  const rect = createRect('Rect', 10, 20, 30, 40)
  const path = createPath('Path', 0, 0, [
    { x: 0, y: 0, inX: 0, inY: 0, outX: 10, outY: 0, smooth: false },
    { x: 40, y: 40, inX: 0, inY: 0, outX: 0, outY: 0, smooth: false },
  ])
  const text = createText('Text', 10, 100, 'Fuzz (PDF)')
  return documentToPdf(insertNodes(base, base.root.id, 0, [rect, path, text]))
}

function nextRandom(seed: number): { value: number; seed: number } {
  const seedNext = (seed * 1664525 + 1013904223) >>> 0
  return { value: seedNext / 0x100000000, seed: seedNext }
}

function mutate(source: string, seed: number): string {
  let text = source
  let random = seed
  const operations = 1 + (seed % 6)
  for (let index = 0; index < operations; index += 1) {
    const roll = nextRandom(random)
    random = roll.seed
    const at = Math.floor(roll.value * Math.max(1, text.length))
    const choice = Math.floor(nextRandom(random).value * 5)
    random = nextRandom(random).seed
    if (choice === 0) text = text.slice(0, at)
    else if (choice === 1) text = text.slice(0, at) + '<g>' + text.slice(at)
    else if (choice === 2) text = text.slice(0, at) + text.slice(at + 1)
    else if (choice === 3) text = text.slice(0, at) + ')' + text.slice(at)
    else text = text.slice(0, at) + '0' + text.slice(at)
  }
  return text
}

test('mutated SVG input refuses without throwing', () => {
  for (let seed = 1; seed <= 150; seed += 1) {
    const input = mutate(SVG, seed)
    assert.doesNotThrow(() => {
      const result = svgToDocument(input, 'Fuzz')
      assert.equal(typeof result.ok, 'boolean')
      if (!result.ok) assert.ok(result.message.length > 0)
    }, `seed ${seed}`)
  }
})

test('mutated PDF input refuses without throwing', () => {
  const base = fixturePdf()
  for (let seed = 1; seed <= 150; seed += 1) {
    const input = mutate(base, seed)
    assert.doesNotThrow(() => {
      const result = pdfToDocument(input, 'Fuzz')
      assert.equal(typeof result.ok, 'boolean')
      if (!result.ok) assert.ok(result.message.length > 0)
    }, `seed ${seed}`)
  }
})

test('deep SVG nesting refuses instead of overflowing the stack', () => {
  const depth = 800
  const input = `<svg xmlns="http://www.w3.org/2000/svg">${'<g>'.repeat(depth)}${'</g>'.repeat(depth)}</svg>`
  assert.doesNotThrow(() => {
    const result = svgToDocument(input, 'Deep')
    assert.equal(result.ok, false)
  })
})

test('malformed AI manifests refuse without throwing', () => {
  const inputs = [
    '%PDF-1.4\n%VECTR-AI-BEGIN\n%not-base64%%%\n%VECTR-AI-END\n',
    `%PDF-1.4\n%VECTR-AI-BEGIN\n%${Buffer.from('{bad json').toString('base64')}\n%VECTR-AI-END\n`,
    '',
    'not an ai file',
  ]
  for (const input of inputs) {
    assert.doesNotThrow(() => {
      const result = aiToDocument(input, 'Fuzz')
      assert.equal(typeof result.ok, 'boolean')
    })
  }
})
