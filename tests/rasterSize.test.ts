import assert from 'node:assert/strict'
import test from 'node:test'
import { clampJpegQuality, MAX_RASTER_PIXELS, rasterSize } from '../src/geom/rasterSize.ts'

test('scale multiplies the artboard and rounds to whole pixels', () => {
  assert.deepEqual(rasterSize(1200, 800, 1), { ok: true, width: 1200, height: 800 })
  assert.deepEqual(rasterSize(1200, 800, 2), { ok: true, width: 2400, height: 1600 })
  assert.deepEqual(rasterSize(100.4, 50.5, 3), { ok: true, width: 301, height: 152 })
  assert.deepEqual(rasterSize(0.2, 0.2, 1), { ok: true, width: 1, height: 1 })
})

test('an export over the pixel or side cap is refused with a named message', () => {
  const tooMany = rasterSize(4000, 4001, 1)
  assert.equal(tooMany.ok, false)
  assert.ok(!tooMany.ok && tooMany.message.includes('16 megapixels'))
  const tooWide = rasterSize(9000, 10, 1)
  assert.equal(tooWide.ok, false)
  const atTheCap = rasterSize(4000, 4000, 1)
  assert.ok(atTheCap.ok && atTheCap.width * atTheCap.height === MAX_RASTER_PIXELS)
  assert.equal(rasterSize(1920, 1080, 2).ok, true)
  assert.equal(rasterSize(1920, 1080, 3).ok, false)
})

test('nonsense sizes and scales are refused, not drawn', () => {
  for (const [w, h, s] of [[0, 10, 1], [10, -1, 1], [Number.NaN, 10, 1], [10, 10, 0], [10, 10, Number.POSITIVE_INFINITY]]) {
    assert.equal(rasterSize(w, h, s).ok, false)
  }
})

test('JPEG quality is a whole percentage', () => {
  assert.equal(clampJpegQuality(90.4), 90)
  assert.equal(clampJpegQuality(0), 1)
  assert.equal(clampJpegQuality(500), 100)
  assert.equal(clampJpegQuality(Number.NaN), 90)
})
