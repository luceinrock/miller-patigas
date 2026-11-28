/** Screen-only placeholder; never HISTORICAL_MEASURED. */
export function placeholderHexFromHue(
  baseAngleDegrees: number,
  slot: number,
): string {
  const hue = (baseAngleDegrees + (slot - 1) * 4) % 360
  const s = 0.55
  const l = 0.32 + ((slot - 1) % 5) * 0.08
  return hslToHex(hue, s, l)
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
  const s = 0.42 + (col / Math.max(1, columns - 1)) * 0.52
  const l = 0.2 + row * 0.24 + (col % 2) * 0.06
  return hslToHex(hue, Math.min(1, s), Math.min(0.88, l))
}

export function grayscalePlaceholderHex(slot: number, total: number): string {
  const l = 0.12 + ((slot - 1) / Math.max(1, total - 1)) * 0.76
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