/**
 * Colour helpers for the panel fields.
 *
 * Pure and tested: a colour the user types must either become a valid `#rrggbb` string the document
 * accepts or be refused, never silently mangled. Everything here works on the hex form the document
 * stores, so there is one colour representation in the product.
 */

export type Rgb = { r: number; g: number; b: number }

/** Accepts `#rgb`, `#rrggbb`, or either without the hash; returns `#rrggbb` or null. */
export function normalizeHex(value: string): string | null {
  const trimmed = value.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [r, g, b] = trimmed.split('')
    return ('#' + r + r + g + g + b + b).toLowerCase()
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return ('#' + trimmed).toLowerCase()
  return null
}

export function toRgb(hex: string): Rgb | null {
  const normalized = normalizeHex(hex)
  if (normalized === null) return null
  return {
    r: Number.parseInt(normalized.slice(1, 3), 16),
    g: Number.parseInt(normalized.slice(3, 5), 16),
    b: Number.parseInt(normalized.slice(5, 7), 16),
  }
}

/** True when text on this colour should be dark, so a swatch label stays readable. */
export function isLightColor(hex: string): boolean {
  const rgb = toRgb(hex)
  if (rgb === null) return false
  // Rec. 709 luma: green dominates perceived brightness, which is what makes this simple and right.
  return (rgb.r * 0.2126 + rgb.g * 0.7152 + rgb.b * 0.0722) / 255 > 0.55
}

export type Hsl = { h: number; s: number; l: number }

/** Converts a document hex colour to HSL; h is degrees, s and l are 0..1. */
export function toHsl(hex: string): Hsl | null {
  const rgb = toRgb(hex)
  if (rgb === null) return null
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const delta = max - min
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  let h: number
  if (max === r) h = (g - b) / delta + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / delta + 2
  else h = (r - g) / delta + 4
  return { h: h * 60, s, l }
}

/** Converts HSL back to a document hex colour, clamping every component. */
export function fromHsl(hsl: Hsl): string {
  const h = ((hsl.h % 360) + 360) % 360
  const s = Math.max(0, Math.min(1, hsl.s))
  const l = Math.max(0, Math.min(1, hsl.l))
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let rgb: [number, number, number]
  if (h < 60) rgb = [c, x, 0]
  else if (h < 120) rgb = [x, c, 0]
  else if (h < 180) rgb = [0, c, x]
  else if (h < 240) rgb = [0, x, c]
  else if (h < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  const channel = (value: number) => Math.round(Math.max(0, Math.min(1, value + m)) * 255)
  return `#${[channel(rgb[0]), channel(rgb[1]), channel(rgb[2])]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}

/** A hue rotation, saturation multiplier, and lightness offset applied to one colour. */
export type RecolourShift = {
  /** Degrees, -180..180. */
  hue: number
  /** Percent, 0..200. */
  saturation: number
  /** Percentage points, -100..100. */
  lightness: number
}

export function recolourHex(hex: string, shift: RecolourShift): string {
  const hsl = toHsl(hex)
  if (hsl === null) return hex
  return fromHsl({
    h: hsl.h + shift.hue,
    s: hsl.s * (shift.saturation / 100),
    l: hsl.l + shift.lightness / 100,
  })
}

/** The quick palette the panels offer, kept in one place so every colour control agrees. */export const PANEL_SWATCHES = [
  '#000000',
  '#1e1e23',
  '#3c3c45',
  '#74747f',
  '#c9c9d4',
  '#ffffff',
  '#e2665c',
  '#e8a33d',
  '#f2d94e',
  '#2fbf9f',
  '#4f7cff',
  '#7c6cf5',
]
