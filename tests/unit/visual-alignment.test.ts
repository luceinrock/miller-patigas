import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { polygonPointsString } from '../../src/components/plane-matrix/polygonPoints'
import { placeSwatchInWorkspace } from '../../src/domain/plane/workspace'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'
import { runCulling } from '../../src/domain/culling/engine'

describe('SVG / culling alignment', () => {
  const catalog = getFixtureCatalog()

  it('uses world polygons that match culling placement', () => {
    const ws = createEmptyWorkspace(catalog, 'align')
    ws.planeInstances = [
      {
        instanceId: 'i',
        planeDefinitionId: 'plane-hue-red',
        x: 40,
        y: 40,
        orientationDegrees: 0,
      },
    ]
    const def = catalog.planeDefinitions.find((p) => p.id === 'plane-hue-red')!
    const swatch = def.swatches[0]!
    const placed = placeSwatchInWorkspace(swatch, def.id, ws.planeInstances[0]!)
    const points = polygonPointsString(placed.polygon)
    expect(points.split(' ').length).toBe(4)

    const culled = runCulling(catalog, ws)
    const isCulled = culled.culledSwatches.some((s) => s.swatchId === swatch.id)
    expect(isCulled).toBe(culled.automaticSwatchIds.includes(swatch.id))
  })
})