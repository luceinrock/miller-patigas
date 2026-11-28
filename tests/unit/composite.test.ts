import { describe, expect, it } from 'vitest'
import { blendHexOverHex } from '../../src/domain/color/composite'

describe('color composite', () => {
  it('blends foreground over background by alpha', () => {
    expect(blendHexOverHex('#ff0000', '#ffffff', 0.5)).toBe('#ff8080')
    expect(blendHexOverHex('#000000', '#ffffff', 0)).toBe('#ffffff')
    expect(blendHexOverHex('#000000', '#ffffff', 1)).toBe('#000000')
  })
})