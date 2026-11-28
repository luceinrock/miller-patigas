import {
  DEFAULT_GRAYSCALE_PLACEMENT,
  DEFAULT_GRILL_TRANSFORM,
  WORKSPACE_SCHEMA_VERSION,
} from '../workspace/defaults'
import type { ColorCullerWorkspace, FixtureCatalog } from '../types'
import { validationError, validationOk, type ValidationResult } from './result'

export function validateWorkspace(
  workspace: ColorCullerWorkspace,
  catalog: FixtureCatalog,
): ValidationResult {
  const hueIds = new Set(catalog.principalHues.map((h) => h.id))
  const planeDefIds = new Set(catalog.planeDefinitions.map((p) => p.id))
  const grillIds = new Set(catalog.grillDefinitions.map((g) => g.id))

  const errors: string[] = []

  if (!Number.isInteger(workspace.schemaVersion) || workspace.schemaVersion < 1) {
    errors.push('workspace.schemaVersion must be a positive integer')
  }
  if (!workspace.id || !workspace.name) {
    errors.push('workspace id and name are required')
  }

  for (const hid of workspace.activeHueIds) {
    if (!hueIds.has(hid)) errors.push(`activeHueIds: unknown hue ${hid}`)
  }

  const instanceIds = new Set<string>()
  for (const inst of workspace.planeInstances) {
    if (instanceIds.has(inst.instanceId)) {
      errors.push(`duplicate plane instanceId: ${inst.instanceId}`)
    }
    instanceIds.add(inst.instanceId)
    if (!planeDefIds.has(inst.planeDefinitionId)) {
      errors.push(
        `plane instance ${inst.instanceId}: unknown planeDefinitionId ${inst.planeDefinitionId}`,
      )
    }
  }

  if (!grillIds.has(workspace.grillId)) {
    errors.push(`unknown grillId: ${workspace.grillId}`)
  }
  if (workspace.grayscaleDefinitionId !== catalog.grayscaleDefinition.id) {
    errors.push(
      `grayscaleDefinitionId must match catalog (${catalog.grayscaleDefinition.id})`,
    )
  }
  const opacity = workspace.grayscaleOpacity
  if (
    typeof opacity !== 'number' ||
    !Number.isFinite(opacity) ||
    opacity < 0 ||
    opacity > 1
  ) {
    errors.push('grayscaleOpacity must be a number from 0 to 1')
  }
  if (typeof workspace.richerPlaneColors !== 'boolean') {
    errors.push('richerPlaneColors must be a boolean')
  }

  const stackIdx = workspace.grayscaleStackIndex
  const planeCount = workspace.planeInstances.length
  if (
    typeof stackIdx !== 'number' ||
    !Number.isFinite(stackIdx) ||
    (stackIdx !== -1 &&
      (!Number.isInteger(stackIdx) || stackIdx < 0 || stackIdx > planeCount))
  ) {
    errors.push(
      'grayscaleStackIndex must be -1 or an integer from 0 to plane count',
    )
  }

  const swatchIds = collectCatalogSwatchIds(catalog)
  for (const id of workspace.overrides.includedSwatchIds) {
    if (!swatchIds.has(id)) errors.push(`override include: unknown swatch ${id}`)
  }
  for (const id of workspace.overrides.excludedSwatchIds) {
    if (!swatchIds.has(id)) errors.push(`override exclude: unknown swatch ${id}`)
  }

  if (errors.length) return validationError(...errors)
  return validationOk()
}

function collectCatalogSwatchIds(catalog: FixtureCatalog): Set<string> {
  const ids = new Set<string>()
  for (const plane of catalog.planeDefinitions) {
    for (const sw of plane.swatches) ids.add(sw.id)
  }
  for (const sw of catalog.grayscaleDefinition.swatches) ids.add(sw.id)
  return ids
}

export function createEmptyWorkspace(
  catalog: FixtureCatalog,
  name: string,
): ColorCullerWorkspace {
  const now = new Date().toISOString()
  const defaultGrill = catalog.grillDefinitions[0]
  if (!defaultGrill) throw new Error('catalog has no grill definition')

  return {
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    id: crypto.randomUUID(),
    name,
    activeHueIds: [],
    planeInstances: [],
    grillId: defaultGrill.id,
    grillTransform: { ...DEFAULT_GRILL_TRANSFORM },
    grayscaleDefinitionId: catalog.grayscaleDefinition.id,
    ...DEFAULT_GRAYSCALE_PLACEMENT,
    overrides: { includedSwatchIds: [], excludedSwatchIds: [] },
    createdAt: now,
    updatedAt: now,
  }
}

export function applyWorkspaceState(
  target: ColorCullerWorkspace,
  source: ColorCullerWorkspace & Record<string, unknown>,
): void {
  target.schemaVersion = source.schemaVersion
  target.id = source.id
  target.name = source.name
  target.activeHueIds = [...source.activeHueIds]
  target.planeInstances = source.planeInstances.map((i) => ({ ...i }))
  target.grillId = source.grillId
  target.grillTransform = { ...source.grillTransform }
  target.grayscaleDefinitionId = source.grayscaleDefinitionId
  target.grayscaleX = source.grayscaleX
  target.grayscaleY = source.grayscaleY
  target.grayscaleOrientationDegrees = source.grayscaleOrientationDegrees
  target.grayscaleOpacity =
    typeof source.grayscaleOpacity === 'number'
      ? source.grayscaleOpacity
      : DEFAULT_GRAYSCALE_PLACEMENT.grayscaleOpacity
  target.grayscaleStackIndex =
    typeof source.grayscaleStackIndex === 'number'
      ? source.grayscaleStackIndex
      : DEFAULT_GRAYSCALE_PLACEMENT.grayscaleStackIndex
  target.grayscaleVisible = source.grayscaleVisible
  target.richerPlaneColors =
    typeof source.richerPlaneColors === 'boolean'
      ? source.richerPlaneColors
      : DEFAULT_GRAYSCALE_PLACEMENT.richerPlaneColors
  target.overrides = {
    includedSwatchIds: [...source.overrides.includedSwatchIds],
    excludedSwatchIds: [...source.overrides.excludedSwatchIds],
  }
  target.createdAt = source.createdAt
  target.updatedAt = source.updatedAt
}