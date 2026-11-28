import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { apertureToWorldPolygon, computeGrillPivot } from '../../src/domain/grill/workspace'

describe('grill aperture transforms', () => {
  const catalog = getFixtureCatalog()
  const grill = catalog.grillDefinitions[0]!
  const aperture = grill.apertures[0]!
  const pivot = computeGrillPivot(grill)

  it('moves aperture center when mirrored horizontally', () => {
    const identity = apertureToWorldPolygon(aperture, pivot, {
      translateX: 0,
      translateY: 0,
      rotationDegrees: 0,
      mirroredX: false,
      mirroredY: false,
    })
    const mirrored = apertureToWorldPolygon(aperture, pivot, {
      translateX: 0,
      translateY: 0,
      rotationDegrees: 0,
      mirroredX: true,
      mirroredY: false,
    })
    const center = (poly: { x: number; y: number }[]) => ({
      x: poly.reduce((s, p) => s + p.x, 0) / poly.length,
      y: poly.reduce((s, p) => s + p.y, 0) / poly.length,
    })
    expect(center(mirrored).x).not.toBeCloseTo(center(identity).x, 1)
  })
})