import { describe, expect, it } from 'vitest'
import {
  hexToHsl,
  hexToHslCss,
  hexToRgbCss,
  swatchIdToCssVarName,
} from '../../src/domain/color/format'

describe('color format', () => {
  it('converts hex to rgb and hsl', () => {
    expect(hexToRgbCss('#ff0000')).toBe('rgb(255, 0, 0)')
    expect(hexToHslCss('#ff0000')).toBe('hsl(0, 100%, 50%)')
    expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 100, l: 50 })
  })

  it('rejects invalid hex', () => {
    expect(hexToRgbCss('not-a-color')).toBeNull()
  })

  it('makes safe css variable names from swatch ids', () => {
    expect(swatchIdToCssVarName('plane-hue-red-slot-1')).toBe(
      '--mcc-plane-hue-red-slot-1',
    )
  })
})