import { describe, expect, it } from 'vitest'
import {
  assignLandscapeStudy,
  assignSiteTheme,
  assignSiteThemeVariant,
  formatMiniSiteThemeForLlm,
  resolveSiteTheme,
  siteThemeOverridesAfterCycle,
  SITE_THEME_VARIANT_COUNT,
} from '../../src/domain/culled/palette-visualizer'

describe('palette visualizer roles', () => {
  it('maps sorted lights to sky and darks to trees', () => {
    const hexes = ['#101010', '#404040', '#808080', '#c0c0c0', '#f0f0f0']
    const land = assignLandscapeStudy(hexes)
    expect(land.skyTop).toBe('#f0f0f0')
    expect(land.tree).toBe('#101010')
  })

  it('returns defaults when palette empty', () => {
    const site = assignSiteTheme([])
    expect(site.background).toBeTruthy()
    const land = assignLandscapeStudy([])
    expect(land.water).toBeTruthy()
  })

  it('cycles site theme variants on the same palette', () => {
    const hexes = ['#101010', '#404040', '#808080', '#c0c0c0', '#f0f0f0']
    const a = assignSiteThemeVariant(hexes, 0)
    const b = assignSiteThemeVariant(hexes, 1)
    expect(a.background).toBe('#f0f0f0')
    expect(b).not.toEqual(a)
  })

  it('applies manual role overrides', () => {
    const hexes = ['#111111', '#eeeeee']
    const resolved = resolveSiteTheme(hexes, 0, { primary: '#111111' })
    expect(resolved.primary).toBe('#111111')
    expect(resolved.background).toBe('#eeeeee')
  })

  it('keeps locked role hex when cycling combo', () => {
    const hexes = ['#101010', '#404040', '#808080', '#c0c0c0', '#f0f0f0']
    const current = assignSiteThemeVariant(hexes, 0)
  const after = siteThemeOverridesAfterCycle(
      current,
      {},
      { background: true },
    )
    expect(after.background).toBe(current.background)
    expect(after.primary).toBeUndefined()
  })

  it('exports labeled hex lines for LLM prompts', () => {
    const hexes = ['#101010', '#f0f0f0']
    const theme = assignSiteTheme(hexes)
    const text = formatMiniSiteThemeForLlm(theme, 0)
    expect(text).toContain('background:')
    expect(text).toContain('text-on-primary:')
    expect(text).toContain('"hints"')
    expect(SITE_THEME_VARIANT_COUNT).toBeGreaterThan(1)
  })
})