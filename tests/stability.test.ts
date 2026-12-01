/**
 * Stability at scale (Phase 9.3): nesting is bounded before recursive consumers see it, and a
 * 10,000-primitive document validates and round-trips through the native format.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { createDocument, createGroup, createRect } from '../src/doc/document.ts'
import { MAX_DOCUMENT_DEPTH, validateDocument } from '../src/doc/validate.ts'
import { deserializeDocument, serializeDocument } from '../src/file/serialize.ts'

test('a document nested beyond the supported depth is refused before recursion', () => {
  const document = createDocument('Deep')
  let parent = document.root
  for (let index = 0; index < MAX_DOCUMENT_DEPTH + 24; index += 1) {
    const group = createGroup(`Group ${index}`)
    parent.children.push(group)
    parent = group
  }
  const result = validateDocument(document)
  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.equal(result.issue.code, 'depth-limit')
    assert.match(result.issue.message, /nested deeper/)
  }
})

test('a 10,000-primitive document validates and round-trips natively', () => {
  const document = createDocument('Scale')
  for (let index = 0; index < 10_000; index += 1) {
    const rect = createRect(`Rect ${index}`, index % 1000, Math.floor(index / 1000) * 10, 8, 8)
    rect.style.fill = '#a94a4a'
    document.root.children.push(rect)
  }
  assert.equal(validateDocument(document).ok, true)
  const serialized = serializeDocument(document).manifest
  const reopened = deserializeDocument(serialized)
  assert.equal(reopened.ok, true)
  if (reopened.ok) {
    assert.equal(reopened.document.root.children.length, 10_000)
    assert.equal(reopened.document.root.children[9999]?.type, 'rect')
  }
})

test('mutated native manifests refuse without throwing', () => {
  const document = createDocument('Manifest fuzz')
  document.root.children.push(createRect('Rect', 10, 20, 30, 40))
  const manifest = serializeDocument(document).manifest
  for (let seed = 1; seed <= 60; seed += 1) {
    const at = (seed * 7919) % manifest.length
    const input = seed % 3 === 0
      ? manifest.slice(0, at)
      : seed % 3 === 1
        ? manifest.slice(0, at) + '}' + manifest.slice(at)
        : manifest.slice(0, at) + manifest.slice(at + 1)
    assert.doesNotThrow(() => {
      const result = deserializeDocument(input)
      assert.equal(typeof result.ok, 'boolean')
    }, `seed ${seed}`)
  }
})
