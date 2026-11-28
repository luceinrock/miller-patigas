import { describe, expect, it } from 'vitest'
import { PRINCIPAL_HUE_COUNT, SLOTS_PER_PLANE } from '../../src/domain/constants'
import { validateCatalog } from '../../src/domain/validation/catalog'
import { getFixtureCatalog } from '../../src/data/catalog'

describe('fixture catalog', () => {
  const catalog = getFixtureCatalog()

  it('loads with valid catalog schema version', () => {
    expect(catalog.schemaVersion).toBeGreaterThanOrEqual(1)
    expect(validateCatalog(catalog).ok).toBe(true)
  })

  it('has exactly 11 principal hues with unique ids', () => {
    expect(catalog.principalHues).toHaveLength(PRINCIPAL_HUE_COUNT)
    const ids = catalog.principalHues.map((h) => h.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('does not use 12 equal 30° sectors for hue angles', () => {
    const spacing = 360 / 12
    const looksLike12 = catalog.principalHues.every(
      (h, i) => Math.abs(h.angleDegrees - i * spacing) < 0.01,
    )
    expect(looksLike12).toBe(false)
  })

  it('references valid hues in every harmony relationship', () => {
    const hueIds = new Set(catalog.principalHues.map((h) => h.id))
    for (const rel of catalog.harmonyRelationships) {
      expect(rel.hueIds.length).toBeGreaterThanOrEqual(2)
      for (const hid of rel.hueIds) {
        expect(hueIds.has(hid)).toBe(true)
      }
    }
  })

  it('has one plane definition per hue with 15 swatches each', () => {
    expect(catalog.planeDefinitions).toHaveLength(PRINCIPAL_HUE_COUNT)
    const hueIds = new Set(catalog.principalHues.map((h) => h.id))
    const allSwatchIds = new Set<string>()

    for (const plane of catalog.planeDefinitions) {
      expect(hueIds.has(plane.hueId)).toBe(true)
      expect(plane.swatches).toHaveLength(SLOTS_PER_PLANE)
      const slots = plane.swatches.map((s) => s.slot).sort((a, b) => a - b)
      expect(slots).toEqual(Array.from({ length: SLOTS_PER_PLANE }, (_, i) => i + 1))
      for (const sw of plane.swatches) {
        expect(sw.planeId).toBe(plane.id)
        expect(sw.provenance).not.toBe('HISTORICAL_MEASURED')
        expect(allSwatchIds.has(sw.id)).toBe(false)
        allSwatchIds.add(sw.id)
      }
    }
  })

  it('includes grayscale and grill fixtures', () => {
    expect(catalog.grayscaleDefinition.swatches.length).toBeGreaterThan(0)
    expect(catalog.grillDefinitions.length).toBeGreaterThan(0)
    expect(catalog.grillDefinitions[0]?.apertures.length).toBeGreaterThan(0)
  })
})