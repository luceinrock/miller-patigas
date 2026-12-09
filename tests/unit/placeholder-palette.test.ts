import { describe, expect, it } from 'vitest'
import {
  grayscalePlaceholderHex,
  placeholderHexFromHue,
} from '../../src/domain/color/placeholder'
import { getFixtureCatalog } from '../../src/data/catalog'
import { hexToHsl } from '../../src/domain/color/format'

describe('placeholder palette range', () => {
  it('includes pure white and black on the grayscale ramp', () => {
    const total = 7
    expect(grayscalePlaceholderHex(1, total).toLowerCase()).toBe('#000000')
    expect(grayscalePlaceholderHex(total, total).toLowerCase()).toBe('#ffffff')
  })

  it('hue plane grid reaches lighter chips than mid-gray', () => {
    const hexes = Array.from({ length: 15 }, (_, i) =>
      placeholderHexFromHue(0, i + 1),
    )
    const maxL = Math.max(
      ...hexes.map((h) => hexToHsl(h)?.l ?? 0),
    )
    expect(maxL).toBeGreaterThan(80)
  })

  it('catalog grayscale has seven swatches', () => {
    expect(getFixtureCatalog().grayscaleDefinition.swatches).toHaveLength(7)
  })
})