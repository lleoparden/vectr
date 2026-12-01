/**
 * Verifies a packaged platform smoke result: six reports, 206 steps, all passing.
 * Accepts the JSON written by `--smoke-output` or a captured log with `[vectr-*]` lines.
 * Usage: node scripts/verify-smoke-log.mjs smoke.json
 */

import { readFileSync } from 'node:fs'

const path = process.argv[2]
if (path === undefined) {
  console.error('usage: node scripts/verify-smoke-log.mjs <result.json|log>')
  process.exit(2)
}
const text = readFileSync(path, 'utf8').trim()
const reports = []
if (text.startsWith('{')) {
  const result = JSON.parse(text)
  for (const report of result.reports ?? []) reports.push({ name: 'report', body: report })
} else {
  for (const line of text.split(/\r?\n/)) {
    const match = /^\[vectr-(smoke|file|text|ui|path|memory)\] (.*)$/.exec(line)
    if (match !== null) reports.push({ name: match[1], body: JSON.parse(match[2]) })
  }
}
const steps = reports.flatMap((report) => report.body.steps ?? [])
const failed = steps.filter((step) => step.ok !== true)
console.log(`reports: ${reports.length}`)
console.log(`steps: ${steps.length}`)
if (failed.length > 0) {
  for (const step of failed) console.error(`FAILED: ${step.name} (${step.detail})`)
}
if (reports.length !== 6 || steps.length !== 206 || failed.length > 0) process.exit(1)
console.log('packaged platform smoke passed')
