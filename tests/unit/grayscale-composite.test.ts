import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { MATRIX_MATTE_HEX } from '../../src/domain/color/composite'
import { resolveGrayscaleCompositeHex } from '../../src/domain/grayscale/composite-display'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'

describe('grayscale composite display', () => {
  const catalog = getFixtureCatalog()

  it('uses matte underlay when no plane is beneath', () => {
    const ws = createEmptyWorkspace(catalog, 'matte')
    ws.grayscaleOpacity = 0.5
    const grayId = catalog.grayscaleDefinition.swatches[0]!.id
    const grayHex = catalog.grayscaleDefinition.swatches[0]!.hex
    const result = resolveGrayscaleCompositeHex(catalog, ws, grayId)
    expect(result).not.toBeNull()
    expect(result!.underlayHex).toBe(MATRIX_MATTE_HEX)
    expect(result!.composed).toBe(true)
    expect(result!.displayHex).not.toBe(grayHex)
  })

  it('composites over a hue plane swatch under the gray chip center', () => {
    const ws = createEmptyWorkspace(catalog, 'under')
    const def = catalog.planeDefinitions[0]!
    ws.planeInstances.push({
      instanceId: 'p1',
      planeDefinitionId: def.id,
      x: ws.grayscaleX,
      y: ws.grayscaleY,
      orientationDegrees: 0,
    })
    ws.grayscaleStackIndex = 1
    ws.grayscaleOpacity = 0.5
    const grayId = catalog.grayscaleDefinition.swatches[0]!.id
    const result = resolveGrayscaleCompositeHex(catalog, ws, grayId)
    expect(result).not.toBeNull()
    const under = def.swatches.find((s) => s.column === 0 && s.row === 0)!.hex
    expect(result!.underlayHex).toBe(under)
    expect(result!.composed).toBe(true)
  })
})