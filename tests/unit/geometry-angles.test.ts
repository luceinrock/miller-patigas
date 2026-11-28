import { describe, expect, it } from 'vitest'
import {
  angleDegreesFromOriginClockwise,
  shortestAngleDeltaDegrees,
} from '../../src/domain/geometry/transform'

describe('geometry angles', () => {
  it('measures clockwise angles from origin', () => {
    expect(angleDegreesFromOriginClockwise(10, 0, 0, 0)).toBeCloseTo(0, 5)
    expect(angleDegreesFromOriginClockwise(0, 10, 0, 0)).toBeCloseTo(90, 5)
  })

  it('finds shortest delta across wrap', () => {
    expect(shortestAngleDeltaDegrees(350, 10)).toBe(20)
    expect(shortestAngleDeltaDegrees(10, 350)).toBe(-20)
  })
})