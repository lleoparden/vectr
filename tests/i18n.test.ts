/**
 * Localization scaffolding (Phase 9.7): catalogue fallback and interpolation.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { currentLocale, setLocale, SUPPORTED_LOCALES, t } from '../src/app/i18n.ts'

test('the shipped catalogue resolves and interpolates', () => {
  assert.deepEqual([...SUPPORTED_LOCALES], ['en'])
  assert.equal(t('app.name'), 'Vectr')
  assert.equal(t('app.windowTitle', { name: 'Poster' }), 'Poster — Vectr')
  assert.equal(t('app.windowTitle', { name: 'Untitled' }), 'Untitled — Vectr')
})

test('missing keys and placeholders fail visibly, not silently', () => {
  assert.equal(t('missing.key'), 'missing.key')
  assert.equal(t('app.windowTitle'), '{name} — Vectr')
})

test('an unsupported locale falls back to English', () => {
  assert.equal(setLocale('fr'), 'en')
  assert.equal(currentLocale(), 'en')
  assert.equal(setLocale('en'), 'en')
})
