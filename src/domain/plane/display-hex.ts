import { richerPlaceholderHexFromHue } from '../color/placeholder'
import type {
  ColorCullerWorkspace,
  FixtureCatalog,
  PlaneSwatch,
} from '../types'

export function effectivePlaneSwatchHex(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
  planeDefinitionId: string,
  swatch: PlaneSwatch,
): string {
  if (!workspace.richerPlaneColors || swatch.provenance !== 'GENERATED_PLACEHOLDER') {
    return swatch.hex
  }
  const plane = catalog.planeDefinitions.find((p) => p.id === planeDefinitionId)
  const hue = plane
    ? catalog.principalHues.find((h) => h.id === plane.hueId)
    : undefined
  if (!hue) return swatch.hex
  return richerPlaceholderHexFromHue(
    hue.angleDegrees,
    swatch.slot,
    catalog.planeLayout.columns,
  )
}

export function resolveEffectiveSwatchHex(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
  swatchId: string,
): string | null {
  for (const plane of catalog.planeDefinitions) {
    const sw = plane.swatches.find((s) => s.id === swatchId)
    if (sw) {
      return effectivePlaneSwatchHex(catalog, workspace, plane.id, sw)
    }
  }
  const gray = catalog.grayscaleDefinition.swatches.find((s) => s.id === swatchId)
  if (gray) return gray.hex
  return null
}