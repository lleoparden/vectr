/**
 * Accessibility audit (Phase 9.6): token contrast, dialog semantics, and the global focus ring.
 * This is a mechanical guard for what can be checked statically; the manual audit is in
 * docs/ACCESSIBILITY.md.
 */

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const shell = new URL('../src/app/shell/', import.meta.url)
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')

function luminance(hex: string): number {
  const channels = hex.slice(1).match(/../g)?.map((value) => parseInt(value, 16) / 255) ?? []
  const linear = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

function contrast(a: string, b: string): number {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

test('brand text and control colours meet WCAG AA', () => {
  const chrome = '#1B1B1F'
  for (const ink of ['#F3EEE8', '#C6BFB7', '#948D86', '#E07C7B']) {
    assert.ok(contrast(ink, chrome) >= 4.5, `${ink} on chrome is ${contrast(ink, chrome).toFixed(2)}`)
  }
  assert.ok(contrast('#A94A4A', '#F3EEE8') >= 4.5, 'accent button text')
  assert.ok(contrast('#A94A4A', chrome) >= 3, 'accent focus/selection on chrome')
})

test('every shell dialog has a role and a labelled title', () => {
  const files = readdirSync(shell).filter((name) => name.endsWith('Dialog.tsx'))
  assert.ok(files.length >= 8)
  for (const file of files) {
    const source = readFileSync(new URL(file, shell), 'utf8')
    assert.match(source, /role="(dialog|alertdialog)"/, file)
    assert.match(source, /aria-labelledby=/, file)
  }
})

test('the global keyboard focus ring and the status live region exist', () => {
  assert.match(styles, /:focus-visible\s*\{[^}]*outline:/s)
  const status = readFileSync(new URL('StatusBar.tsx', shell), 'utf8')
  assert.match(status, /aria-live="polite"/)
})
