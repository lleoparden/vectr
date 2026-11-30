/**
 * The bucket content signature (issue #156).
 *
 * A bucket is reused while its signature is unchanged, so every pixel-affecting field must be in
 * it. The gradient used to be missing, which meant switching a fill to a gradient never repainted.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { contentSignature } from '../src/render/signature.ts'
import type { SceneShape } from '../src/render/scene.ts'

function shape(overrides: Partial<SceneShape> = {}): SceneShape {
  return {
    id: 'shape-1',
    kind: 'rect',
    root: 'artboard-1',
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    width: 100,
    height: 50,
    cornerRadius: 0,
    lineFrom: 'top-left',
    sides: 0,
    innerRadius: 0,
    startAngle: 0,
    sweepAngle: 0,
    pie: false,
    fill: '#4f7cff',
    gradient: null,
    gradientTarget: null,
    stroke: null,
    opacity: 1,
    fillOpacity: 1,
    blendMode: null,
    effects: null,
    fills: null,
    strokes: null,
    text: null,
    clip: null,
    layers: [],
    knockout: false,
    pattern: null,
    brushId: null,
    brushArt: null,
    freeform: null,
    mesh: null,
    assetId: null,
    crop: null,
    maskAssetId: null,
    ...overrides,
  }
}

const gradient = {
  type: 'linear' as const,
  stops: [
    { offset: 0, color: '#4f7cff' },
    { offset: 1, color: '#ffffff' },
  ],
  from: { x: 0.5, y: 1 },
  to: { x: 0.5, y: 0 },
}

test('switching a shape to a gradient changes its signature', () => {
  const plain = contentSignature([shape()])
  const filled = contentSignature([shape({ gradient })])
  assert.notEqual(plain, filled, 'a gradient must force the bucket to re-record')
})

test('every gradient property that paints is part of the signature', () => {
  const base = contentSignature([shape({ gradient })])
  assert.notEqual(base, contentSignature([shape({ gradient: { ...gradient, type: 'radial' } })]), 'type')
  assert.notEqual(base, contentSignature([shape({ gradient: { ...gradient, stops: [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }] } })]), 'stop colours')
  assert.notEqual(base, contentSignature([shape({ gradient: { ...gradient, from: { x: 0, y: 0 } } })]), 'from point')
  assert.notEqual(base, contentSignature([shape({ gradientTarget: 'stroke' })]), 'gradient target')
})

test('opacity, blend mode, corner radius, and text all repaint', () => {
  const base = contentSignature([shape()])
  assert.notEqual(base, contentSignature([shape({ opacity: 0.5 })]), 'opacity')
  assert.notEqual(base, contentSignature([shape({ blendMode: 'multiply' })]), 'blend mode')
  assert.notEqual(base, contentSignature([shape({ cornerRadius: 8 })]), 'corner radius')
  assert.notEqual(base, contentSignature([shape({ kind: 'text', text: { content: 'hello', fontSize: 16, fontFamily: 'sans-serif', align: 'left', lineHeight: 20 } })]), 'text')
})

test('an unchanged shape keeps its signature, so an idle bucket still reuses its picture', () => {
  assert.equal(contentSignature([shape()]), contentSignature([shape()]))
})

test('an opacity mask and its inversion repaint', () => {
  const mask = {
    id: 'group-1:mask-1',
    points: [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
    ],
    x: 0,
    y: 0,
    scaleX: 1,
    scaleY: 1,
    luma: 1,
    invert: false,
  }
  const base = contentSignature([shape()])
  const maskLayer = { kind: 'mask' as const, ...mask }
  const masked = contentSignature([shape({ layers: [maskLayer] })])
  assert.notEqual(base, masked, 'a mask must force the bucket to re-record')
  assert.notEqual(masked, contentSignature([shape({ layers: [{ ...maskLayer, invert: true }] })]), 'invert')
  assert.notEqual(masked, contentSignature([shape({ layers: [{ ...maskLayer, luma: 0.2 }] })]), 'mask luminance')
  assert.notEqual(
    masked,
    contentSignature([shape({ layers: [maskLayer, { kind: 'group', id: 'group:1', opacity: 0.5, blendMode: null, isolated: false }] })]),
    'a group layer',
  )
})

test('fill and stroke stacks repaint, including every per-layer line-style field', () => {
  const base = contentSignature([shape()])
  const fill = contentSignature([shape({ fills: [{ color: '#A94A4A', opacity: 1 }] })])
  assert.notEqual(base, fill, 'a fill stack must re-record')
  assert.notEqual(fill, contentSignature([shape({ fills: [{ color: '#A94A4A', opacity: 0.5 }] })]), 'fill layer opacity')

  const stroke = contentSignature([shape({ strokes: [{ color: '#4F7CFF', width: 2, opacity: 1, cap: 'round' }] })])
  assert.notEqual(base, stroke, 'a stroke stack must re-record')
  assert.notEqual(
    stroke,
    contentSignature([shape({ strokes: [{ color: '#4F7CFF', width: 2, opacity: 1, cap: 'butt' }] })]),
    'stroke layer cap',
  )
  assert.notEqual(
    stroke,
    contentSignature([shape({ strokes: [{ color: '#4F7CFF', width: 2, opacity: 1, cap: 'round', dash: [4, 2] }] })]),
    'stroke layer dash',
  )
  assert.notEqual(
    stroke,
    contentSignature([shape({ strokes: [{ color: '#4F7CFF', width: 2, opacity: 1, cap: 'round', align: 'inside' }] })]),
    'stroke layer alignment',
  )
})
