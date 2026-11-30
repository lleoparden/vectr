/**
 * Rectangular grid mesh gradients (Phase 7.5).
 *
 * A mesh is a rows × columns grid of colour nodes evenly spaced in the object's box. The renderer
 * samples it bilinearly; arbitrary mesh lines, warping, and per-patch handles are not modelled.
 */

import type { MeshGradient } from './types.ts'
import { toRgb, type Rgb } from '../geom/color.ts'

export const MIN_MESH_SIZE = 2
export const MAX_MESH_SIZE = 6

const HEX = /^#[0-9a-fA-F]{6}$/

export type MeshProblem = {
  code: 'invalid-index' | 'non-finite'
  message: string
}

export function meshProblem(mesh: MeshGradient): MeshProblem | null {
  if (
    !Number.isInteger(mesh.rows) ||
    !Number.isInteger(mesh.columns) ||
    mesh.rows < MIN_MESH_SIZE ||
    mesh.rows > MAX_MESH_SIZE ||
    mesh.columns < MIN_MESH_SIZE ||
    mesh.columns > MAX_MESH_SIZE
  ) {
    return {
      code: 'invalid-index',
      message: `A mesh needs ${MIN_MESH_SIZE}..${MAX_MESH_SIZE} rows and columns.`,
    }
  }
  if (!Array.isArray(mesh.colors) || mesh.colors.length !== mesh.rows * mesh.columns) {
    return { code: 'invalid-index', message: 'A mesh needs one colour per node.' }
  }
  if (!mesh.colors.every((color) => HEX.test(color))) {
    return { code: 'invalid-index', message: 'A mesh node needs a hex colour.' }
  }
  return null
}

function nodeColor(mesh: MeshGradient, row: number, column: number): Rgb {
  return toRgb(mesh.colors[row * mesh.columns + column] ?? '#000000') ?? { r: 0, g: 0, b: 0 }
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Bilinear colour at a normalized point in the object's box. */
export function meshColorAt(mesh: MeshGradient, x: number, y: number): Rgb {
  const u = Math.max(0, Math.min(1, x)) * (mesh.columns - 1)
  const v = Math.max(0, Math.min(1, y)) * (mesh.rows - 1)
  const column = Math.min(mesh.columns - 2, Math.floor(u))
  const row = Math.min(mesh.rows - 2, Math.floor(v))
  const tx = u - column
  const ty = v - row
  const top = nodeColor(mesh, row, column)
  const topRight = nodeColor(mesh, row, column + 1)
  const bottom = nodeColor(mesh, row + 1, column)
  const bottomRight = nodeColor(mesh, row + 1, column + 1)
  return {
    r: Math.round(mix(mix(top.r, topRight.r, tx), mix(bottom.r, bottomRight.r, tx), ty)),
    g: Math.round(mix(mix(top.g, topRight.g, tx), mix(bottom.g, bottomRight.g, tx), ty)),
    b: Math.round(mix(mix(top.b, topRight.b, tx), mix(bottom.b, bottomRight.b, tx), ty)),
  }
}

/** Resizes a mesh's node grid, keeping overlapping colours and filling new nodes with `fallback`. */
export function resizeMesh(mesh: MeshGradient, rows: number, columns: number, fallback: string): MeshGradient {
  const colors: string[] = []
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      colors.push(mesh.colors[row * mesh.columns + column] ?? fallback)
    }
  }
  return { rows, columns, colors }
}
