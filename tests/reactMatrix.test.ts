import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { MATRIX, renderMatrixTable } from '../src/file/reactMatrix.ts'

const source = readFileSync(new URL('../src/file/react.ts', import.meta.url), 'utf8')
const doc = readFileSync(new URL('../docs/COMPILER.md', import.meta.url), 'utf8')

test('matrix ids are unique', () => {
  assert.equal(new Set(MATRIX.map((row) => row.id)).size, MATRIX.length)
})

test('COMPILER.md carries the generated matrix (run npm run matrix)', () => {
  const match = /<!-- matrix:start -->\r?\n([\s\S]*?)\r?\n<!-- matrix:end -->/.exec(doc)
  assert.ok(match, 'matrix markers are missing')
  assert.equal(match[1].replace(/\r\n/g, '\n'), renderMatrixTable())
})

test('every compiler warning is a matrix row, and every warning row is used', () => {
  const used = new Set([...source.matchAll(/warn\(report, '([a-z-]+)'/g)].map((m) => m[1]))
  const warned = new Set(MATRIX.filter((row) => row.warning !== undefined).map((row) => row.id))
  for (const id of used) assert.ok(warned.has(id), `warn() uses ${id}, which has no warning row`)
  for (const id of warned) assert.ok(used.has(id), `matrix row ${id} is never used by the compiler`)
})
