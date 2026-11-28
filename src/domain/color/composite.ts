import { hexToRgb, rgbToHex, type Rgb } from './format'

/** Matrix matte when no swatch lies beneath a grayscale chip. */
export const MATRIX_MATTE_HEX = '#f4f4f0'

export function blendRgbOverRgb(foreground: Rgb, background: Rgb, alpha: number): Rgb {
  const a = Math.min(1, Math.max(0, alpha))
  const channel = (fg: number, bg: number) => fg * a + bg * (1 - a)
  return {
    r: channel(foreground.r, background.r),
    g: channel(foreground.g, background.g),
    b: channel(foreground.b, background.b),
  }
}

export function blendHexOverHex(
  foregroundHex: string,
  backgroundHex: string,
  alpha: number,
): string {
  const fg = hexToRgb(foregroundHex)
  const bg = hexToRgb(backgroundHex)
  if (!fg) return foregroundHex
  if (!bg) return foregroundHex
  return rgbToHex(blendRgbOverRgb(fg, bg, alpha))
}