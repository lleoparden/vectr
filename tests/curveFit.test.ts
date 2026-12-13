import assert from 'node:assert/strict'
import test from 'node:test'
import { fitCurve } from '../src/geom/curveFit.ts'
import { cubicPoint } from '../src/geom/path.ts'
import { createPencilTool } from '../src/tools/pencil.ts'
import type { ToolHost } from '../src/tools/types.ts'

const circle = (count: number, radius = 100) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * 2 * i) / count
    return { x: radius * Math.cos(a), y: radius * Math.sin(a) }
  })

function nearestDistance(anchors: ReturnType<typeof fitCurve>, point: { x: number; y: number }): number {
  let best = Infinity
  for (let i = 0; i < anchors.length - 1; i += 1) {
    for (let k = 0; k <= 400; k += 1) {
      const p = cubicPoint(anchors[i], anchors[i + 1], k / 400)
      best = Math.min(best, Math.hypot(p.x - point.x, p.y - point.y))
    }
  }
  return best
}

test('a straight line fits to two anchors', () => {
  const line = Array.from({ length: 30 }, (_, i) => ({ x: i * 3, y: i * 2 }))
  const anchors = fitCurve(line, 1)
  assert.equal(anchors.length, 2)
  assert.deepEqual([anchors[0].x, anchors[0].y], [0, 0])
})

test('circle samples fit within tolerance with far fewer anchors than samples', () => {
  const samples = circle(120)
  const anchors = fitCurve(samples, 1)
  assert.ok(anchors.length >= 3 && anchors.length <= 12, `${anchors.length} anchors`)
  for (const sample of samples) assert.ok(nearestDistance(anchors, sample) <= 2, 'sample strayed from the curve')
})

test('a looser tolerance never needs more anchors', () => {
  const samples = circle(200)
  assert.ok(fitCurve(samples, 8).length <= fitCurve(samples, 0.5).length)
})

test('degenerate input gives no path', () => {
  assert.deepEqual(fitCurve([], 1), [])
  assert.deepEqual(fitCurve([{ x: 1, y: 1 }], 1), [])
  assert.deepEqual(fitCurve([{ x: 1, y: 1 }, { x: 1, y: 1 }], 1), [])
})

function host() {
  const calls: string[] = []
  const h = {
    zoomFactor: () => 1,
    setPenDraft: (draft: unknown) => calls.push(draft === null ? 'draft:null' : 'draft'),
    commitPenPath: (anchors: unknown[], closed: boolean) => calls.push(`commit:${anchors.length >= 2}:${closed}`),
  } as unknown as ToolHost
  return { h, calls }
}
const at = (x: number, y: number) => ({ scene: { x, y }, screen: { x, y } })
const mods = { shift: false, alt: false, meta: false, ctrl: false }

test('a tap commits nothing; a drag commits one open path', () => {
  const tool = createPencilTool('crosshair')
  const tap = host()
  tool.onPointerDown(tap.h, at(10, 10), mods)
  tool.onPointerUp(tap.h, at(10, 10), mods)
  assert.ok(!tap.calls.some((call) => call.startsWith('commit')))

  const drag = host()
  tool.onPointerDown(drag.h, at(0, 0), mods)
  for (let x = 5; x <= 100; x += 5) tool.onPointerMove(drag.h, at(x, Math.sin(x / 20) * 20), mods)
  tool.onPointerUp(drag.h, at(105, 0), mods)
  assert.equal(drag.calls.filter((call) => call.startsWith('commit')).length, 1)
  assert.ok(drag.calls.includes('commit:true:false'))
})

test('ending near the start closes the stroke; Escape leaves nothing', () => {
  const tool = createPencilTool('crosshair')
  const closed = host()
  const ring = circle(40, 60)
  tool.onPointerDown(closed.h, at(ring[0].x, ring[0].y), mods)
  for (const p of ring.slice(1, -1)) tool.onPointerMove(closed.h, at(p.x, p.y), mods)
  tool.onPointerUp(closed.h, at(ring[0].x + 2, ring[0].y + 1), mods)
  assert.ok(closed.calls.includes('commit:true:true'))

  const cancelled = host()
  tool.onPointerDown(cancelled.h, at(0, 0), mods)
  tool.onPointerMove(cancelled.h, at(50, 50), mods)
  tool.cancel(cancelled.h)
  tool.onPointerUp(cancelled.h, at(80, 80), mods)
  assert.ok(!cancelled.calls.some((call) => call.startsWith('commit')))
})
