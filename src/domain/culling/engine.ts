import type { ColorCullerWorkspace, FixtureCatalog, HuePlaneDefinition } from '../types'
import { allApertureWorldPolygons } from '../grill/workspace'
import { placeGrayscaleSwatch } from '../grayscale/workspace'
import { placeSwatchInWorkspace } from '../plane/workspace'
import { convexPolygonsOverlap } from '../geometry/polygon'
import type { CulledSwatch, CullingResult } from './types'

type WorkspaceSwatch = {
  swatchId: string
  source: 'hue-plane' | 'grayscale'
  planeDefinitionId?: string
  planeInstanceId?: string
  polygon: { x: number; y: number }[]
}

function resolvePlaneDefinition(
  catalog: FixtureCatalog,
  planeDefinitionId: string,
): HuePlaneDefinition | undefined {
  return catalog.planeDefinitions.find((p) => p.id === planeDefinitionId)
}

function collectWorkspaceSwatches(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
): WorkspaceSwatch[] {
  const items: WorkspaceSwatch[] = []

  for (const instance of workspace.planeInstances) {
    const def = resolvePlaneDefinition(catalog, instance.planeDefinitionId)
    if (!def) continue
    for (const swatch of def.swatches) {
      const placed = placeSwatchInWorkspace(swatch, def.id, instance)
      items.push(placed)
    }
  }

  if (workspace.grayscaleVisible) {
    for (const swatch of catalog.grayscaleDefinition.swatches) {
      const placed = placeGrayscaleSwatch(
        swatch,
        workspace.grayscaleX,
        workspace.grayscaleY,
        workspace.grayscaleOrientationDegrees,
      )
      items.push(placed)
    }
  }

  return items
}

function automaticSelection(
  swatches: WorkspaceSwatch[],
  aperturePolygons: ReturnType<typeof allApertureWorldPolygons>,
): string[] {
  if (aperturePolygons.length === 0) return []

  const selected: string[] = []
  const seen = new Set<string>()

  for (const sw of swatches) {
    if (seen.has(sw.swatchId)) continue
    for (const aperture of aperturePolygons) {
      if (convexPolygonsOverlap(sw.polygon, aperture)) {
        selected.push(sw.swatchId)
        seen.add(sw.swatchId)
        break
      }
    }
  }

  return selected.sort(compareIds)
}

function compareIds(a: string, b: string): number {
  return a.localeCompare(b)
}

function applyOverrides(
  automaticIds: string[],
  workspace: ColorCullerWorkspace,
): { finalIds: string[]; manualIncludes: Set<string> } {
  const excluded = new Set(workspace.overrides.excludedSwatchIds)
  const manualIncludes = new Set(workspace.overrides.includedSwatchIds)

  const final = new Set<string>()
  for (const id of automaticIds) {
    if (!excluded.has(id)) final.add(id)
  }
  for (const id of manualIncludes) {
    final.add(id)
  }

  return {
    finalIds: [...final].sort(compareIds),
    manualIncludes,
  }
}

function resolveSwatchMeta(
  swatchId: string,
  catalog: FixtureCatalog,
  swatches: WorkspaceSwatch[],
): Pick<CulledSwatch, 'source' | 'planeDefinitionId' | 'planeInstanceId'> {
  const placed = swatches.find((s) => s.swatchId === swatchId)
  if (placed) {
    return {
      source: placed.source,
      planeDefinitionId: placed.planeDefinitionId,
      planeInstanceId: placed.planeInstanceId,
    }
  }
  if (catalog.grayscaleDefinition.swatches.some((s) => s.id === swatchId)) {
    return { source: 'grayscale' }
  }
  for (const def of catalog.planeDefinitions) {
    if (def.swatches.some((s) => s.id === swatchId)) {
      return { source: 'hue-plane', planeDefinitionId: def.id }
    }
  }
  return { source: 'hue-plane' }
}

function buildCulledList(
  catalog: FixtureCatalog,
  finalIds: string[],
  automaticIds: string[],
  manualIncludes: Set<string>,
  excluded: Set<string>,
  swatches: WorkspaceSwatch[],
): CulledSwatch[] {
  const autoSet = new Set(automaticIds)

  return finalIds.map((swatchId) => {
    const wasAutomatic = autoSet.has(swatchId) && !excluded.has(swatchId)
    const selectionKind: CulledSwatch['selectionKind'] =
      manualIncludes.has(swatchId) && !wasAutomatic
        ? 'manual-include'
        : 'automatic'
    const meta = resolveSwatchMeta(swatchId, catalog, swatches)

    return {
      swatchId,
      selectionKind,
      ...meta,
    }
  })
}

/**
 * Deterministic culling pipeline (pure TS). Same catalog + workspace → same output.
 */
export function runCulling(
  catalog: FixtureCatalog,
  workspace: ColorCullerWorkspace,
): CullingResult {
  const grill = catalog.grillDefinitions.find((g) => g.id === workspace.grillId)
  const swatches = collectWorkspaceSwatches(catalog, workspace)

  const aperturePolygons = grill
    ? allApertureWorldPolygons(grill, workspace.grillTransform)
    : []

  const automaticSwatchIds = automaticSelection(swatches, aperturePolygons)
  const { finalIds, manualIncludes } = applyOverrides(automaticSwatchIds, workspace)
  const excluded = new Set(workspace.overrides.excludedSwatchIds)
  const culledSwatches = buildCulledList(
    catalog,
    finalIds,
    automaticSwatchIds,
    manualIncludes,
    excluded,
    swatches,
  )

  return { automaticSwatchIds, culledSwatches }
}