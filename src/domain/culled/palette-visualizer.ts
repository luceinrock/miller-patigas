import { hexToHsl } from '../color/format'

export interface SiteTheme {
  background: string
  surface: string
  text: string
  primary: string
  accent: string
  muted: string
}

export const SITE_THEME_COLOR_ROLES = [
  'background',
  'surface',
  'primary',
  'accent',
  'muted',
] as const

export type SiteThemeColorRole = (typeof SITE_THEME_COLOR_ROLES)[number]

export const SITE_THEME_ROLE_LABELS: Record<SiteThemeColorRole, string> = {
  background: 'Page background',
  surface: 'Surface (header & cards)',
  primary: 'Primary / CTA',
  accent: 'Accent border',
  muted: 'Muted secondary',
}

/** Short hints for export — where the mini-site mock uses each role. */
export const SITE_THEME_ROLE_HINTS: Record<SiteThemeColorRole, string> = {
  background: 'body, hero gradient base',
  surface: 'top bar, card section background',
  primary: 'primary button fill',
  accent: 'card border / emphasis',
  muted: 'secondary card border & tint',
}

export const SITE_THEME_VARIANT_COUNT = 6

export interface MiniSiteThemeClipboard {
  background: string
  surface: string
  primary: string
  accent: string
  muted: string
  textOnBackground: string
  textOnSurface: string
  textOnPrimary: string
}

type SiteIndexRecipe = (paletteSize: number) => Record<SiteThemeColorRole, number>

const SITE_THEME_VARIANT_RECIPES: SiteIndexRecipe[] = [
  (n) => ({
    background: n - 1,
    surface: Math.max(0, n - 2),
    primary: Math.floor(n * 0.35),
    accent: Math.floor(n * 0.55),
    muted: Math.floor(n * 0.2),
  }),
  (n) => ({
    background: Math.max(0, n - 2),
    surface: n - 1,
    primary: Math.floor(n * 0.55),
    accent: Math.floor(n * 0.35),
    muted: Math.floor(n * 0.45),
  }),
  (n) => ({
    background: n - 1,
    surface: Math.floor(n * 0.5),
    primary: Math.floor(n * 0.25),
    accent: Math.floor(n * 0.75),
    muted: Math.floor(n * 0.1),
  }),
  (n) => ({
    background: 0,
    surface: Math.floor(n * 0.12),
    primary: Math.floor(n * 0.5),
    accent: Math.floor(n * 0.72),
    muted: Math.floor(n * 0.35),
  }),
  (n) => ({
    background: Math.floor(n * 0.85),
    surface: Math.floor(n * 0.65),
    primary: Math.floor(n * 0.4),
    accent: 0,
    muted: Math.floor(n * 0.55),
  }),
  (n) => ({
    background: Math.floor(n * 0.7),
    surface: n - 1,
    primary: Math.floor(n * 0.15),
    accent: Math.floor(n * 0.45),
    muted: Math.floor(n * 0.3),
  }),
]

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

/** Empty-palette fallback; matches app `style.css` mini site preset 1 export. */
const DEFAULT_SITE_THEME: SiteTheme = {
  background: '#ffffff',
  surface: '#e0e5eb',
  text: '#1a181c',
  primary: '#7ea2c8',
  accent: '#c7d3db',
  muted: '#c8957e',
}

/** Map display hexes (light → dark) to a simple landing-page theme. */
export function assignSiteTheme(hexes: string[]): SiteTheme {
  return assignSiteThemeVariant(hexes, 0)
}

/** Auto-assign theme using preset mapping variant (cycle button). */
export function assignSiteThemeVariant(
  hexes: string[],
  variantIndex: number,
): SiteTheme {
  const sorted = byLightness(hexes)
  const n = sorted.length
  if (n === 0) {
    return { ...DEFAULT_SITE_THEME }
  }
  const v =
    ((variantIndex % SITE_THEME_VARIANT_COUNT) + SITE_THEME_VARIANT_COUNT) %
    SITE_THEME_VARIANT_COUNT
  const idx = SITE_THEME_VARIANT_RECIPES[v]!(n)
  return {
    background: pick(sorted, idx.background),
    surface: pick(sorted, idx.surface),
    text: pick(sorted, 0),
    primary: pick(sorted, idx.primary),
    accent: pick(sorted, idx.accent),
    muted: pick(sorted, idx.muted),
  }
}

export function resolveSiteTheme(
  hexes: string[],
  variantIndex: number,
  overrides: Partial<Record<SiteThemeColorRole, string>>,
): SiteTheme {
  const base = assignSiteThemeVariant(hexes, variantIndex)
  const merged = { ...base }
  for (const role of SITE_THEME_COLOR_ROLES) {
    const hex = overrides[role]
    if (hex) merged[role] = hex
  }
  return merged
}

/** After cycling combo: freeze locked roles; clear overrides on unlocked so auto applies. */
export function siteThemeOverridesAfterCycle(
  current: Pick<SiteTheme, SiteThemeColorRole>,
  overrides: Partial<Record<SiteThemeColorRole, string>>,
  locked: Partial<Record<SiteThemeColorRole, boolean>>,
): Partial<Record<SiteThemeColorRole, string>> {
  const next = { ...overrides }
  for (const role of SITE_THEME_COLOR_ROLES) {
    if (locked[role]) {
      next[role] = current[role]
    } else {
      delete next[role]
    }
  }
  return next
}

export function miniSiteThemeClipboard(theme: SiteTheme): MiniSiteThemeClipboard {
  return {
    background: theme.background,
    surface: theme.surface,
    primary: theme.primary,
    accent: theme.accent,
    muted: theme.muted,
    textOnBackground: contrastingTextOn(theme.background),
    textOnSurface: contrastingTextOn(theme.surface),
    textOnPrimary: contrastingTextOn(theme.primary),
  }
}

/** Labeled hex list for pasting into design tools or LLM prompts. */
export function formatMiniSiteThemeForLlm(
  theme: SiteTheme,
  variantIndex: number,
): string {
  const c = miniSiteThemeClipboard(theme)
  const lines = [
    '# Mini site theme (Miller-Patigas culled palette)',
    `# Auto preset ${(variantIndex % SITE_THEME_VARIANT_COUNT) + 1} of ${SITE_THEME_VARIANT_COUNT} — edit roles in app as needed.`,
    '',
    '## Color roles (where to use each hex)',
  ]
  for (const role of SITE_THEME_COLOR_ROLES) {
    lines.push(
      `${role}: ${theme[role]}  — ${SITE_THEME_ROLE_HINTS[role]}`,
    )
  }
  lines.push(
    '',
    '## Accessible text (derived contrast on surfaces)',
    `text-on-background: ${c.textOnBackground}`,
    `text-on-surface: ${c.textOnSurface}`,
    `text-on-primary: ${c.textOnPrimary}`,
    '',
    '## CSS custom properties (mini-site mock)',
    `--ms-bg: ${c.background};`,
    `--ms-surface: ${c.surface};`,
    `--ms-text: ${c.textOnBackground};`,
    `--ms-primary: ${c.primary};`,
    `--ms-primary-text: ${c.textOnPrimary};`,
    `--ms-accent: ${c.accent};`,
    `--ms-muted: ${c.muted};`,
    `--ms-on-surface: ${c.textOnSurface};`,
    '',
    '## JSON',
    JSON.stringify(
      {
        roles: Object.fromEntries(
          SITE_THEME_COLOR_ROLES.map((role) => [role, theme[role]]),
        ),
        text: {
          onBackground: c.textOnBackground,
          onSurface: c.textOnSurface,
          onPrimary: c.textOnPrimary,
        },
        hints: SITE_THEME_ROLE_HINTS,
      },
      null,
      2,
    ),
  )
  return lines.join('\n')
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