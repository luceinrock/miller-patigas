import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { validateCatalog } from '../../src/domain/validation/catalog'
import {
  createEmptyWorkspace,
  validateWorkspace,
} from '../../src/domain/validation/workspace'
import type { FixtureCatalog } from '../../src/domain/types'

describe('validateCatalog', () => {
  it('rejects wrong principal hue count', () => {
    const catalog = getFixtureCatalog()
    const bad: FixtureCatalog = {
      ...catalog,
      principalHues: catalog.principalHues.slice(0, 10),
    }
    const result = validateCatalog(bad)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('exactly 11'))).toBe(true)
    }
  })

  it('rejects 12-sector hue angles', () => {
    const catalog = getFixtureCatalog()
    const spacing = 360 / 12
    const bad: FixtureCatalog = {
      ...catalog,
      principalHues: catalog.principalHues.map((h, i) => ({
        ...h,
        angleDegrees: i * spacing,
      })),
    }
    const result = validateCatalog(bad)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('30°'))).toBe(true)
    }
  })
})

describe('validateWorkspace', () => {
  const catalog = getFixtureCatalog()

  it('accepts empty workspace from factory', () => {
    const ws = createEmptyWorkspace(catalog, 'Test')
    expect(validateWorkspace(ws, catalog).ok).toBe(true)
    expect(ws.grayscaleOpacity).toBe(1)
  })

  it('rejects grayscale opacity outside 0–1', () => {
    const ws = createEmptyWorkspace(catalog, 'Test')
    ws.grayscaleOpacity = 1.2
    const result = validateWorkspace(ws, catalog)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('grayscaleOpacity'))).toBe(true)
    }
  })

  it('rejects unknown plane definition id', () => {
    const ws = createEmptyWorkspace(catalog, 'Test')
    ws.planeInstances.push({
      instanceId: 'inst-1',
      planeDefinitionId: 'plane-unknown',
      x: 0,
      y: 0,
      orientationDegrees: 0,
    })
    const result = validateWorkspace(ws, catalog)
    expect(result.ok).toBe(false)
  })
})