import { describe, expect, it } from 'vitest'
import {
  grillLocalToWorld,
  planeLocalToWorld,
  rotatePointClockwise,
} from '../../src/domain/geometry/transform'
import type { GrillTransform } from '../../src/domain/types'

describe('rotatePointClockwise', () => {
  it('leaves points unchanged at 0°', () => {
    expect(rotatePointClockwise(10, 0, 0, 0, 0)).toEqual({ x: 10, y: 0 })
  })

  it('rotates 90° clockwise', () => {
    const p = rotatePointClockwise(10, 0, 0, 0, 90)
    expect(p.x).toBeCloseTo(0, 10)
    expect(p.y).toBeCloseTo(10, 10)
  })
})

describe('planeLocalToWorld', () => {
  it('translates with identity orientation', () => {
    expect(planeLocalToWorld(5, 8, 0, 100, 50)).toEqual({ x: 105, y: 58 })
  })
})

describe('grillLocalToWorld', () => {
  const pivot = { x: 50, y: 50 }
  const identity: GrillTransform = {
    translateX: 0,
    translateY: 0,
    rotationDegrees: 0,
    mirroredX: false,
    mirroredY: false,
  }

  it('applies translation', () => {
    const t = { ...identity, translateX: 10, translateY: 20 }
    const p = grillLocalToWorld(50, 50, pivot, t)
    expect(p).toEqual({ x: 60, y: 70 })
  })

  it('mirrors horizontally about pivot', () => {
    const t: GrillTransform = { ...identity, mirroredX: true }
    const p = grillLocalToWorld(60, 50, pivot, t)
    expect(p.x).toBeCloseTo(40)
    expect(p.y).toBeCloseTo(50)
  })

  it('mirrors vertically about pivot', () => {
    const t: GrillTransform = { ...identity, mirroredY: true }
    const p = grillLocalToWorld(50, 60, pivot, t)
    expect(p.x).toBeCloseTo(50)
    expect(p.y).toBeCloseTo(40)
  })
})