/**
 * Freehand curve fitting (PATH-03, Pencil). Turns a polyline of pointer samples into a short cubic
 * Bezier spline that stays within `error` of every sample: Schneider's algorithm (Graphics Gems I),
 * which fits one cubic by least squares, refines the parameters by Newton-Raphson, and splits at the
 * worst point when the fit is still too loose. Pure arithmetic, no dependency.
 */

import type { PathAnchor, PathPoint } from './path.ts'

type Vec = PathPoint
type Cubic = [Vec, Vec, Vec, Vec]

const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y })
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y })
const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k })
const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y
const len = (a: Vec): number => Math.hypot(a.x, a.y)
const unit = (a: Vec): Vec => {
  const l = len(a)
  return l === 0 ? { x: 0, y: 0 } : mul(a, 1 / l)
}

function bezierAt(c: Cubic, t: number): Vec {
  const s = 1 - t
  return add(
    add(mul(c[0], s * s * s), mul(c[1], 3 * s * s * t)),
    add(mul(c[2], 3 * s * t * t), mul(c[3], t * t * t)),
  )
}
function derivative1(c: Cubic, t: number): Vec {
  const s = 1 - t
  return add(
    add(mul(sub(c[1], c[0]), 3 * s * s), mul(sub(c[2], c[1]), 6 * s * t)),
    mul(sub(c[3], c[2]), 3 * t * t),
  )
}
function derivative2(c: Cubic, t: number): Vec {
  return add(
    mul(add(sub(c[2], mul(c[1], 2)), c[0]), 6 * (1 - t)),
    mul(add(sub(c[3], mul(c[2], 2)), c[1]), 6 * t),
  )
}

function chordParameters(points: Vec[]): number[] {
  const u = [0]
  for (let i = 1; i < points.length; i += 1) u.push(u[i - 1] + len(sub(points[i], points[i - 1])))
  const total = u[u.length - 1]
  return total === 0 ? u : u.map((value) => value / total)
}

function generate(points: Vec[], u: number[], tan1: Vec, tan2: Vec): Cubic {
  const first = points[0]
  const last = points[points.length - 1]
  let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0
  for (let i = 0; i < points.length; i += 1) {
    const t = u[i]
    const s = 1 - t
    const b1 = 3 * s * s * t
    const b2 = 3 * s * t * t
    const a1 = mul(tan1, b1)
    const a2 = mul(tan2, b2)
    c00 += dot(a1, a1)
    c01 += dot(a1, a2)
    c11 += dot(a2, a2)
    const tmp = sub(points[i], add(mul(first, s * s * s + b1), mul(last, b2 + t * t * t)))
    x0 += dot(a1, tmp)
    x1 += dot(a2, tmp)
  }
  const det = c00 * c11 - c01 * c01
  const chord = len(sub(last, first))
  let alpha1 = det === 0 ? 0 : (x0 * c11 - x1 * c01) / det
  let alpha2 = det === 0 ? 0 : (c00 * x1 - c01 * x0) / det
  const epsilon = 1e-6 * chord
  if (alpha1 < epsilon || alpha2 < epsilon) {
    alpha1 = alpha2 = chord / 3
  }
  return [first, add(first, mul(tan1, alpha1)), add(last, mul(tan2, alpha2)), last]
}

function reparameterize(curve: Cubic, points: Vec[], u: number[]): number[] {
  return u.map((t, i) => {
    const d = sub(bezierAt(curve, t), points[i])
    const d1 = derivative1(curve, t)
    const d2 = derivative2(curve, t)
    const denominator = dot(d1, d1) + dot(d, d2)
    return denominator === 0 ? t : Math.min(1, Math.max(0, t - dot(d, d1) / denominator))
  })
}

function maxError(curve: Cubic, points: Vec[], u: number[]): { distance: number; index: number } {
  let distance = 0
  let index = Math.floor(points.length / 2)
  for (let i = 1; i < points.length - 1; i += 1) {
    const d = len(sub(bezierAt(curve, u[i]), points[i]))
    if (d >= distance) {
      distance = d
      index = i
    }
  }
  return { distance, index }
}

function fit(points: Vec[], tan1: Vec, tan2: Vec, error: number, out: Cubic[]): void {
  if (points.length === 2) {
    const gap = len(sub(points[1], points[0])) / 3
    out.push([points[0], add(points[0], mul(tan1, gap)), add(points[1], mul(tan2, gap)), points[1]])
    return
  }
  let u = chordParameters(points)
  let curve = generate(points, u, tan1, tan2)
  let { distance, index } = maxError(curve, points, u)
  if (distance < error) {
    out.push(curve)
    return
  }
  if (distance < error * error * 16) {
    for (let pass = 0; pass < 4; pass += 1) {
      u = reparameterize(curve, points, u)
      curve = generate(points, u, tan1, tan2)
      ;({ distance, index } = maxError(curve, points, u))
      if (distance < error) {
        out.push(curve)
        return
      }
    }
  }
  index = Math.min(points.length - 2, Math.max(1, index))
  const centre = unit(sub(points[index - 1], points[index + 1]))
  fit(points.slice(0, index + 1), tan1, centre, error, out)
  fit(points.slice(index), mul(centre, -1), tan2, error, out)
}

/**
 * Fits a cubic spline to `samples` within `error` scene units. Fewer than two distinct samples give
 * no anchors; two give a straight segment. Anchors are smooth where two cubics join.
 */
export function fitCurve(samples: PathPoint[], error: number): PathAnchor[] {
  const points: Vec[] = []
  for (const sample of samples) {
    const previous = points[points.length - 1]
    if (previous === undefined || previous.x !== sample.x || previous.y !== sample.y) points.push(sample)
  }
  if (points.length < 2) return []
  const out: Cubic[] = []
  const end = points.length - 1
  fit(
    points,
    unit(sub(points[Math.min(1, end)], points[0])),
    unit(sub(points[Math.max(end - 1, 0)], points[end])),
    Math.max(error, 1e-6),
    out,
  )
  const anchors: PathAnchor[] = out.map((c, i) => ({
    x: c[0].x,
    y: c[0].y,
    inX: i === 0 ? 0 : out[i - 1][2].x - c[0].x,
    inY: i === 0 ? 0 : out[i - 1][2].y - c[0].y,
    outX: c[1].x - c[0].x,
    outY: c[1].y - c[0].y,
    smooth: i > 0,
  }))
  const last = out[out.length - 1]
  anchors.push({ x: last[3].x, y: last[3].y, inX: last[2].x - last[3].x, inY: last[2].y - last[3].y, outX: 0, outY: 0, smooth: false })
  return anchors
}
