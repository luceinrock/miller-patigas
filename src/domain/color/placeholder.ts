const PLANE_COLUMNS = 5

/** Screen-only placeholder; never HISTORICAL_MEASURED. */
export function placeholderHexFromHue(
  baseAngleDegrees: number,
  slot: number,
): string {
  const index = slot - 1
  const row = Math.floor(index / PLANE_COLUMNS)
  const col = index % PLANE_COLUMNS
  const hue = (baseAngleDegrees + col * 4 + row * 2) % 360
  const s = Math.max(0.08, 0.58 - row * 0.18)
  const l = 0.22 + row * 0.26 + col * 0.04
  return hslToHex(hue, Math.min(1, s), Math.min(0.97, l))
}

/** Wider hue/sat/light spread on the 3×5 plane grid — display option only. */
export function richerPlaceholderHexFromHue(
  baseAngleDegrees: number,
  slot: number,
  columns = 5,
): string {
  const index = slot - 1
  const row = Math.floor(index / columns)
  const col = index % columns
  const hueOffset = (col - 2) * 14 + row * 5
  const hue = (baseAngleDegrees + hueOffset + 360) % 360
  const s = 0.35 + (col / Math.max(1, columns - 1)) * 0.58
  const l = 0.08 + row * 0.32 + (col % 2) * 0.08
  return hslToHex(hue, Math.min(1, s), Math.min(0.99, l))
}

/** Grayscale ramp from pure black (slot 1) to pure white (last slot). */
export function grayscalePlaceholderHex(slot: number, total: number): string {
  if (total <= 1) return '#808080'
  const t = (slot - 1) / (total - 1)
  const l = t
  return hslToHex(0, 0, l)
}

export function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}