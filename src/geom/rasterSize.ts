/**
 * Raster export sizing (FILE-03). Pure arithmetic: how many pixels an artboard becomes at a scale,
 * and the cap that keeps one export from allocating hundreds of MiB. The renderer and the dialog
 * both ask this module, so the number the user sees is the number that is drawn.
 */

export type RasterFormat = 'png' | 'jpeg' | 'webp'

/** Scale multiples of the artboard's own pixel size that the dialog offers. */
export const RASTER_SCALES = [1, 2, 3, 4] as const

/** No side may exceed this, and the whole image may not exceed `MAX_RASTER_PIXELS`. */
export const MAX_RASTER_SIDE = 8192
export const MAX_RASTER_PIXELS = 16_000_000

export type RasterSize = { ok: true; width: number; height: number } | { ok: false; message: string }

export function rasterSize(artboardWidth: number, artboardHeight: number, scale: number): RasterSize {
  if (!Number.isFinite(artboardWidth) || !Number.isFinite(artboardHeight) || artboardWidth <= 0 || artboardHeight <= 0) {
    return { ok: false, message: 'The artboard has no size to export.' }
  }
  if (!Number.isFinite(scale) || scale <= 0) {
    return { ok: false, message: 'The export scale must be a positive number.' }
  }
  const width = Math.max(1, Math.round(artboardWidth * scale))
  const height = Math.max(1, Math.round(artboardHeight * scale))
  if (width > MAX_RASTER_SIDE || height > MAX_RASTER_SIDE || width * height > MAX_RASTER_PIXELS) {
    return {
      ok: false,
      message: `${width} × ${height} px is over the export limit (16 megapixels, ${MAX_RASTER_SIDE} px per side). Lower the scale.`,
    }
  }
  return { ok: true, width, height }
}

/** JPEG quality is a whole percentage between 1 and 100. */
export function clampJpegQuality(quality: number): number {
  if (!Number.isFinite(quality)) return 90
  return Math.min(100, Math.max(1, Math.round(quality)))
}
