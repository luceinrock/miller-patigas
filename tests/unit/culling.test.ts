import { describe, expect, it } from 'vitest'
import { runCulling } from '../../src/domain/culling/engine'
import { getFixtureCatalog } from '../../src/data/catalog'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'
import type { ColorCullerWorkspace } from '../../src/domain/types'

const catalog = getFixtureCatalog()
const grill = catalog.grillDefinitions[0]!

function workspaceWithRedPlaneAligned(): ColorCullerWorkspace {
  const ws = createEmptyWorkspace(catalog, 'cull-test')
  ws.planeInstances = [
    {
      instanceId: 'inst-red',
      planeDefinitionId: 'plane-hue-red',
      x: 40,
      y: 40,
      orientationDegrees: 0,
    },
  ]
  return ws
}

describe('runCulling', () => {
  it('selects swatches under apertures at identity transform', () => {
    const ws = workspaceWithRedPlaneAligned()
    const result = runCulling(catalog, ws)
    expect(result.automaticSwatchIds.length).toBeGreaterThan(0)
    expect(result.automaticSwatchIds).toContain('plane-hue-red-slot-1')
  })

  it('is deterministic for the same input', () => {
    const ws = workspaceWithRedPlaneAligned()
    const a = runCulling(catalog, ws)
    const b = runCulling(catalog, ws)
    expect(a).toEqual(b)
  })

  it('returns no automatic selections when grill is translated away', () => {
    const ws = workspaceWithRedPlaneAligned()
    ws.grillTransform = {
      translateX: 500,
      translateY: 500,
      rotationDegrees: 0,
      mirroredX: false,
      mirroredY: false,
    }
    const result = runCulling(catalog, ws)
    expect(result.automaticSwatchIds).toEqual([])
  })

  it('does not duplicate swatches when multiple apertures overlap one chip', () => {
    const ws = workspaceWithRedPlaneAligned()
    const result = runCulling(catalog, ws)
    const ids = result.automaticSwatchIds
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('omits grayscale when layer is hidden', () => {
    const ws = workspaceWithRedPlaneAligned()
    ws.grayscaleVisible = true
    ws.grayscaleX = 40
    ws.grayscaleY = 40
    ws.grayscaleOrientationDegrees = 0
    const withGray = runCulling(catalog, ws)
    ws.grayscaleVisible = false
    const withoutGray = runCulling(catalog, ws)
    const grayId = catalog.grayscaleDefinition.swatches[0]!.id
    expect(withGray.automaticSwatchIds).toContain(grayId)
    expect(withoutGray.automaticSwatchIds).not.toContain(grayId)
  })

  it('keeps stable swatch ids when plane orientation changes', () => {
    const ws = workspaceWithRedPlaneAligned()
    ws.planeInstances[0]!.orientationDegrees = 45
    const at45 = runCulling(catalog, ws)
    expect(at45.automaticSwatchIds.length).toBeGreaterThan(0)
    for (const id of at45.automaticSwatchIds) {
      expect(id.startsWith('plane-hue-red-slot-')).toBe(true)
    }
    const first = at45.culledSwatches[0]
    expect(first?.planeDefinitionId).toBe('plane-hue-red')
    expect(first?.planeInstanceId).toBe('inst-red')
  })

  it('applies manual exclude and include', () => {
    const ws = workspaceWithRedPlaneAligned()
    const auto = runCulling(catalog, ws).automaticSwatchIds[0]!
    ws.overrides.excludedSwatchIds = [auto]
    const excluded = runCulling(catalog, ws)
    expect(excluded.culledSwatches.find((s) => s.swatchId === auto)).toBeUndefined()

    ws.overrides.excludedSwatchIds = []
    ws.overrides.includedSwatchIds = ['grayscale-slot-1']
    ws.grayscaleVisible = false
    const manual = runCulling(catalog, ws)
    const entry = manual.culledSwatches.find((s) => s.swatchId === 'grayscale-slot-1')
    expect(entry?.selectionKind).toBe('manual-include')
    expect(entry?.source).toBe('grayscale')
  })

  it('handles grill with zero apertures safely', () => {
    const ws = workspaceWithRedPlaneAligned()
    const emptyGrillId = 'grill-empty-test'
    const badCatalog = {
      ...catalog,
      grillDefinitions: [{ id: emptyGrillId, apertures: [], evidenceStatus: 'RECONSTRUCTION' as const }],
    }
    ws.grillId = emptyGrillId
    const result = runCulling(badCatalog, ws)
    expect(result.automaticSwatchIds).toEqual([])
  })

  it('selects fewer swatches after grill translation', () => {
    const ws = workspaceWithRedPlaneAligned()
    const baseCount = runCulling(catalog, ws).automaticSwatchIds.length
    ws.grillTransform.translateY = 200
    const shifted = runCulling(catalog, ws).automaticSwatchIds.length
    expect(shifted).toBeLessThan(baseCount)
  })
})

describe('grill fixture sanity', () => {
  it('has apertures for overlap tests', () => {
    expect(grill.apertures.length).toBeGreaterThanOrEqual(2)
  })
})