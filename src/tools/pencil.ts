/**
 * The Pencil tool (PATH-03). Drag to draw a freehand line; on release the pointer samples are fitted
 * to a short cubic spline and committed as one path, so a stroke is one undo entry. Releasing near
 * where the stroke began closes it. The preview is the fitted curve itself, so what is drawn while
 * dragging is what is committed. A tap, or Escape, leaves nothing behind.
 */

import { fitCurve } from '../geom/curveFit.ts'
import type { Point } from '../geom/transform.ts'
import { PEN_CLOSE_DISTANCE } from './pen.ts'
import type { Tool, ToolHost, ToolPoint } from './types.ts'

/** A held mouse cannot grow the stroke without bound. */
export const PENCIL_MAX_SAMPLES = 20_000
/** Fit error and sample spacing, in screen pixels, so a stroke feels the same at any zoom. */
export const PENCIL_FIT_PIXELS = 2.5
export const PENCIL_MIN_SPACING_PIXELS = 2
/** Strokes shorter than this (screen pixels) are taps. */
export const PENCIL_MIN_LENGTH_PIXELS = 4

export function createPencilTool(cursor: string): Tool {
  let samples: Point[] | null = null

  const reset = (host: ToolHost): void => {
    samples = null
    host.setPenDraft(null)
  }

  return {
    id: 'pencil',
    cursor,

    onPointerDown(host: ToolHost, point: ToolPoint): void {
      samples = [point.scene]
    },

    onPointerMove(host: ToolHost, point: ToolPoint): void {
      if (samples === null || samples.length >= PENCIL_MAX_SAMPLES) return
      const last = samples[samples.length - 1]
      const zoom = host.zoomFactor()
      if (Math.hypot(point.scene.x - last.x, point.scene.y - last.y) < PENCIL_MIN_SPACING_PIXELS * zoom) return
      samples.push(point.scene)
      host.setPenDraft({ anchors: fitCurve(samples, PENCIL_FIT_PIXELS * zoom), cursor: null })
    },

    onPointerUp(host: ToolHost, point: ToolPoint): void {
      if (samples === null) return
      const zoom = host.zoomFactor()
      const first = samples[0]
      const last = samples[samples.length - 1]
      const points =
        Math.hypot(point.scene.x - last.x, point.scene.y - last.y) > 0 && samples.length < PENCIL_MAX_SAMPLES
          ? [...samples, point.scene]
          : samples
      let length = 0
      for (let i = 1; i < points.length; i += 1) length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
      const closes =
        points.length >= 4 && Math.hypot(point.scene.x - first.x, point.scene.y - first.y) <= PEN_CLOSE_DISTANCE * zoom
      // A closing stroke ends on its start, so that last sample is dropped rather than doubled.
      const anchors = fitCurve(closes ? points.slice(0, -1) : points, PENCIL_FIT_PIXELS * zoom)
      reset(host)
      if (length < PENCIL_MIN_LENGTH_PIXELS * zoom || anchors.length < 2) return
      host.commitPenPath(anchors, closes)
    },

    cancel(host: ToolHost): void {
      reset(host)
    },
  }
}
