export interface Rgb {
  r: number
  g: number
  b: number
}

export function hexToRgb(hex: string): Rgb | null {
  return parseHex(hex)
}

function parseHex(hex: string): Rgb | null {
  const normalized = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return null
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  }
}

export function rgbToHex(rgb: Rgb): string {
  const byte = (n: number) =>
    Math.min(255, Math.max(0, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
  return `#${byte(rgb.r)}${byte(rgb.g)}${byte(rgb.b)}`
}

export function hexToRgbCss(hex: string): string | null {
  const rgb = parseHex(hex)
  if (!rgb) return null
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}

export interface Hsl {
  /** Degrees 0–360 (0 for achromatic). */
  h: number
  /** Percent 0–100. */
  s: number
  /** Percent 0–100. */
  l: number
}

function rgbToHsl(rgb: Rgb): Hsl {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) }
  }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  switch (max) {
    case r:
      h = (g - b) / d + (g < b ? 6 : 0)
      break
    case g:
      h = (b - r) / d + 2
      break
    default:
      h = (r - g) / d + 4
  }
  h /= 6
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export function hexToHsl(hex: string): Hsl | null {
  const rgb = parseHex(hex)
  if (!rgb) return null
  return rgbToHsl(rgb)
}

export function hexToHslCss(hex: string): string | null {
  const hsl = hexToHsl(hex)
  if (!hsl) return null
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
}

export function swatchIdToCssVarName(swatchId: string): string {
  return `--mcc-${swatchId.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase()}`
}