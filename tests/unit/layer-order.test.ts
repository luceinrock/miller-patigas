import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { buildMatrixLayerOrder, effectiveGrayscaleStackIndex } from '../../src/domain/matrix/layer-order'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'

describe('matrix layer order', () => {
  const catalog = getFixtureCatalog()

  it('inserts grayscale at configured index', () => {
    const ws = createEmptyWorkspace(catalog, 'Stack')
    ws.planeInstances = [
      {
        instanceId: 'a',
        planeDefinitionId: catalog.planeDefinitions[0]!.id,
        x: 0,
        y: 0,
        orientationDegrees: 0,
      },
      {
        instanceId: 'b',
        planeDefinitionId: catalog.planeDefinitions[1]!.id,
        x: 10,
        y: 10,
        orientationDegrees: 0,
      },
    ]
    ws.grayscaleStackIndex = 1
    const order = buildMatrixLayerOrder(ws)
    expect(order.map((t) => (t.kind === 'plane' ? t.instanceId : 'gray'))).toEqual([
      'a',
      'gray',
      'b',
    ])
  })

  it('maps -1 stack index to top of planes', () => {
    const ws = createEmptyWorkspace(catalog, 'Top gray')
    ws.planeInstances = [
      {
        instanceId: 'only',
        planeDefinitionId: catalog.planeDefinitions[0]!.id,
        x: 0,
        y: 0,
        orientationDegrees: 0,
      },
    ]
    ws.grayscaleStackIndex = -1
    expect(effectiveGrayscaleStackIndex(ws)).toBe(1)
  })
})