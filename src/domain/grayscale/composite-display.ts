import { blendHexOverHex, MATRIX_MATTE_HEX } from '../color/composite'
import { pointInConvexPolygon, polygonCentroid } from '../geometry/polygon'
import { buildMatrixLayerOrder } from '../matrix/layer-order'
import type { ColorCullerWorkspace, FixtureCatalog } from '../types'
import { placeGrayscaleSwatch } from './workspace'
import { placeSwatchInWorkspace } from '../plane/workspace'
import { effectivePlaneSwatchHex } from '../plane/display-hex'

export interface GrayscaleCompositeResult {
  displayHex: string
  fixtureHex: string
  underlayHex: string
  composed: boolean
}

export function resolveGrayscaleCompositeHex(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
  grayscaleSwatchId: string,
): GrayscaleCompositeResult | null {
  const swatch = catalog.grayscaleDefinition.swatches.find(
    (s) => s.id === grayscaleSwatchId,
  )
  if (!swatch) return null

  const fixtureHex = swatch.hex
  const alpha = workspace.grayscaleOpacity
  if (!workspace.grayscaleVisible || alpha >= 1) {
    return {
      displayHex: fixtureHex,
      fixtureHex,
      underlayHex: MATRIX_MATTE_HEX,
      composed: false,
    }
  }

  const placed = placeGrayscaleSwatch(
    swatch,
    workspace.grayscaleX,
    workspace.grayscaleY,
    workspace.grayscaleOrientationDegrees,
  )
  const sample = polygonCentroid(placed.polygon)
  const underlayHex = resolveUnderlayHexAtPoint(catalog, workspace, sample)

  const displayHex = blendHexOverHex(fixtureHex, underlayHex, alpha)
  return {
    displayHex,
    fixtureHex,
    underlayHex,
    composed: alpha < 1,
  }
}

function resolveUnderlayHexAtPoint(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
  point: { x: number; y: number },
): string {
  const layers = buildMatrixLayerOrder(workspace)
  const grayLayerIndex = layers.findIndex((t) => t.kind === 'grayscale')
  const stop = grayLayerIndex < 0 ? layers.length : grayLayerIndex

  let topHex: string | null = null
  for (let li = stop - 1; li >= 0; li--) {
    const token = layers[li]
    if (!token || token.kind !== 'plane') continue
    const instance = workspace.planeInstances.find(
      (p) => p.instanceId === token.instanceId,
    )
    if (!instance) continue
    const def = catalog.planeDefinitions.find(
      (p) => p.id === instance.planeDefinitionId,
    )
    if (!def) continue

    for (const planeSw of def.swatches) {
      const placed = placeSwatchInWorkspace(planeSw, def.id, instance)
      if (pointInConvexPolygon(point, placed.polygon)) {
        topHex = effectivePlaneSwatchHex(catalog, workspace, def.id, planeSw)
      }
    }
    if (topHex) break
  }

  return topHex ?? MATRIX_MATTE_HEX
}