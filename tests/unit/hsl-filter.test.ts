import { describe, expect, it } from 'vitest'
import { hexToHsl } from '../../src/domain/color/format'
import {
  FULL_HSL_RANGE,
  isHslFilterActive,
  matchesHslFilter,
} from '../../src/domain/color/hsl-filter'

describe('hsl filter', () => {
  it('treats full range as inactive', () => {
    expect(isHslFilterActive(FULL_HSL_RANGE)).toBe(false)
    const red = hexToHsl('#ff0000')
    expect(red).not.toBeNull()
    if (red) expect(matchesHslFilter(red, FULL_HSL_RANGE)).toBe(true)
  })

  it('filters by saturation and lightness', () => {
    const red = hexToHsl('#ff0000')!
    expect(
      matchesHslFilter(red, { ...FULL_HSL_RANGE, sMin: 80, sMax: 100 }),
    ).toBe(true)
    expect(
      matchesHslFilter(red, { ...FULL_HSL_RANGE, lMin: 60, lMax: 100 }),
    ).toBe(false)
  })

  it('supports hue wrap when min greater than max', () => {
    const red = hexToHsl('#ff0000')!
    const filter = { ...FULL_HSL_RANGE, hMin: 350, hMax: 20 }
    expect(matchesHslFilter(red, filter)).toBe(true)
    const green = hexToHsl('#00ff00')!
    expect(matchesHslFilter(green, filter)).toBe(false)
  })
})