import { describe, expect, it } from 'vitest'
import {
  contrastTargetCount,
  selectByLightnessContrast,
} from '../../src/domain/color/contrast-filter'

describe('contrast filter', () => {
  const items = ['a', 'b', 'c', 'd', 'e']
  const l: Record<string, number> = { a: 10, b: 30, c: 50, d: 70, e: 90 }

  it('keeps all at 0%', () => {
    expect(contrastTargetCount(5, 0)).toBe(5)
    const out = selectByLightnessContrast(items, (id) => l[id]!, 5)
    expect(out).toEqual(items)
  })

  it('keeps only lightest and darkest at 100%', () => {
    expect(contrastTargetCount(5, 100)).toBe(2)
    const out = selectByLightnessContrast(items, (id) => l[id]!, 2)
    expect(out).toEqual(['a', 'e'])
  })

  it('takes from both lightness tails at partial contrast', () => {
    const count = contrastTargetCount(5, 50)
    expect(count).toBe(3)
    const out = selectByLightnessContrast(items, (id) => l[id]!, count)
    expect(out).toEqual(['a', 'b', 'e'])
  })
})