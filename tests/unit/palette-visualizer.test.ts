import { describe, expect, it } from 'vitest'
import {
  assignLandscapeStudy,
  assignSiteTheme,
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
})