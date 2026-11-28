import { hexToHsl } from '../color/format'

export interface SiteTheme {
  background: string
  surface: string
  text: string
  primary: string
  accent: string
  muted: string
}

export interface LandscapeStudyColors {
  skyTop: string
  skyLow: string
  sun: string
  hillFar: string
  hillMid: string
  hillNear: string
  water: string
  tree: string
  ground: string
}

const FALLBACK = '#8a8a8a'

function byLightness(hexes: string[]): string[] {
  return [...hexes].sort((a, b) => {
    const la = hexToHsl(a)?.l ?? 50
    const lb = hexToHsl(b)?.l ?? 50
    return la - lb
  })
}

function pick(sorted: string[], index: number): string {
  if (!sorted.length) return FALLBACK
  const i = Math.max(0, Math.min(sorted.length - 1, index))
  return sorted[i]!
}

/** Map display hexes (light → dark) to a simple landing-page theme. */
export function assignSiteTheme(hexes: string[]): SiteTheme {
  const sorted = byLightness(hexes)
  const n = sorted.length
  if (n === 0) {
    return {
      background: '#f4f4f0',
      surface: '#ffffff',
      text: '#1a181c',
      primary: '#2d6a4f',
      accent: '#5c4a7a',
      muted: '#5c5a62',
    }
  }
  return {
    background: pick(sorted, n - 1),
    surface: pick(sorted, Math.max(0, n - 2)),
    text: pick(sorted, 0),
    primary: pick(sorted, Math.floor(n * 0.35)),
    accent: pick(sorted, Math.floor(n * 0.55)),
    muted: pick(sorted, Math.floor(n * 0.2)),
  }
}

/** Painter-style landscape: light colors lift sky; dark anchor foreground. */
export function assignLandscapeStudy(hexes: string[]): LandscapeStudyColors {
  const sorted = byLightness(hexes)
  const n = sorted.length
  if (n === 0) {
    return {
      skyTop: '#b8d4e8',
      skyLow: '#d4e4ef',
      sun: '#f0e6b8',
      hillFar: '#7a9a8a',
      hillMid: '#4a6a5a',
      hillNear: '#2f4a3a',
      water: '#5a8a9a',
      tree: '#1a2e24',
      ground: '#3d5248',
    }
  }
  return {
    skyTop: pick(sorted, n - 1),
    skyLow: pick(sorted, Math.max(0, n - 2)),
    sun: pick(sorted, n - 1),
    hillFar: pick(sorted, Math.floor(n * 0.65)),
    hillMid: pick(sorted, Math.floor(n * 0.45)),
    hillNear: pick(sorted, Math.floor(n * 0.3)),
    water: pick(sorted, Math.floor(n * 0.5)),
    tree: pick(sorted, 0),
    ground: pick(sorted, Math.floor(n * 0.15)),
  }
}

/** WCAG-ish: pick light or dark text on a background. */
export function contrastingTextOn(bgHex: string): string {
  const hsl = hexToHsl(bgHex)
  if (!hsl) return '#1a181c'
  return hsl.l >= 58 ? '#1a181c' : '#f8f6f1'
}