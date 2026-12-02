/**
 * Capability audit guard (Phase 9.2): the catalog and the audit must stay in step.
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const catalog = readFileSync(new URL('../docs/PARITY_CATALOG.md', import.meta.url), 'utf8')
const audit = readFileSync(new URL('../docs/AUDIT_PHASE9.md', import.meta.url), 'utf8')

const statuses = new Set(['planned', 'designed', 'building', 'verified', 'blocked', 'deferred'])

function catalogRows(): Array<{ id: string; status: string; text: string }> {
  return catalog
    .split(/\r?\n/)
    .filter((line) => /^\| [A-Z]+-\d+ \|/.test(line))
    .map((line) => {
      const parts = line.split('|').map((part) => part.trim())
      return { id: parts[1], status: parts[3], text: line }
    })
}

function auditRows(): Array<{ id: string; verdict: string }> {
  return audit
    .split(/\r?\n/)
    .filter((line) => /^\| [A-Z]+-\d+ \|/.test(line))
    .map((line) => {
      const parts = line.split('|').map((part) => part.trim())
      return { id: parts[1], verdict: parts[3] }
    })
}

test('every catalog row is unique and has a valid status', () => {
  const rows = catalogRows()
  assert.equal(rows.length, 39)
  const ids = rows.map((row) => row.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const row of rows) assert.ok(statuses.has(row.status), `${row.id} has status ${row.status}`)
})

test('every catalog row is classified in the Phase 9 audit', () => {
  const catalogIds = catalogRows().map((row) => row.id).sort()
  const audited = auditRows()
  assert.equal(audited.length, 39)
  assert.deepEqual(audited.map((row) => row.id).sort(), catalogIds)
  for (const row of audited) {
    assert.ok(['Verified', 'Partial', 'Planned', 'Deferred'].includes(row.verdict), `${row.id}: ${row.verdict}`)
  }
  assert.match(audit, /23 verified · 4 partial · 6 planned · 6 deferred · \*\*39 audited\*\*/)
})

test('deferred catalog rows carry a reason', () => {
  for (const row of catalogRows().filter((entry) => entry.status === 'deferred')) {
    assert.match(row.text, /deferred/i, `${row.id} has no deferred reason`)
  }
})
