import { PRINCIPAL_HUE_COUNT, SLOTS_PER_PLANE } from '../constants'
import type { FixtureCatalog, PlaneSwatch } from '../types'
import {
  mergeResults,
  validationError,
  validationOk,
  type ValidationResult,
} from './result'

export function validateCatalog(catalog: FixtureCatalog): ValidationResult {
  return mergeResults(
    validateSchemaVersion(catalog.schemaVersion),
    validatePrincipalHues(catalog.principalHues),
    validateHarmonies(catalog.harmonyRelationships, catalog.principalHues),
    validatePlaneLayout(catalog.planeLayout),
    validatePlaneDefinitions(
      catalog.planeDefinitions,
      catalog.principalHues,
      catalog.planeLayout,
    ),
    validateGrayscale(catalog.grayscaleDefinition),
    validateGrillDefinitions(catalog.grillDefinitions),
  )
}

function validateSchemaVersion(version: number): ValidationResult {
  if (!Number.isInteger(version) || version < 1) {
    return validationError(`catalog.schemaVersion must be a positive integer, got ${version}`)
  }
  return validationOk()
}

function validatePrincipalHues(
  hues: FixtureCatalog['principalHues'],
): ValidationResult {
  const errors: string[] = []
  if (hues.length !== PRINCIPAL_HUE_COUNT) {
    errors.push(
      `principalHues must contain exactly ${PRINCIPAL_HUE_COUNT} records, got ${hues.length}`,
    )
  }
  const ids = new Set<string>()
  for (const hue of hues) {
    if (ids.has(hue.id)) errors.push(`duplicate principal hue id: ${hue.id}`)
    ids.add(hue.id)
  }
  const twelfthSpacing = 360 / 12
  if (
    hues.length === PRINCIPAL_HUE_COUNT &&
    hues.every((h, i) => Math.abs(h.angleDegrees - i * twelfthSpacing) < 0.01)
  ) {
    errors.push(
      'principal hue angles must not use 12 equal sectors (30° spacing); use explicit configured angles',
    )
  }
  if (errors.length) return validationError(...errors)
  return validationOk()
}

function validateHarmonies(
  harmonies: FixtureCatalog['harmonyRelationships'],
  hues: FixtureCatalog['principalHues'],
): ValidationResult {
  const hueIds = new Set(hues.map((h) => h.id))
  const errors: string[] = []
  const ids = new Set<string>()
  for (const rel of harmonies) {
    if (ids.has(rel.id)) errors.push(`duplicate harmony id: ${rel.id}`)
    ids.add(rel.id)
    if (rel.hueIds.length < 2) {
      errors.push(`harmony ${rel.id} must reference at least two hues`)
    }
    for (const hid of rel.hueIds) {
      if (!hueIds.has(hid)) {
        errors.push(`harmony ${rel.id} references unknown hue id: ${hid}`)
      }
    }
  }
  if (errors.length) return validationError(...errors)
  return validationOk()
}

function validatePlaneLayout(layout: FixtureCatalog['planeLayout']): ValidationResult {
  if (layout.rows * layout.columns !== SLOTS_PER_PLANE) {
    return validationError(
      `planeLayout must define ${SLOTS_PER_PLANE} slots, got ${layout.rows}×${layout.columns}`,
    )
  }
  return validationOk()
}

function validatePlaneDefinitions(
  planes: FixtureCatalog['planeDefinitions'],
  hues: FixtureCatalog['principalHues'],
  layout: FixtureCatalog['planeLayout'],
): ValidationResult {
  const hueIds = new Set(hues.map((h) => h.id))
  const errors: string[] = []
  const planeIds = new Set<string>()
  const swatchIds = new Set<string>()

  if (planes.length !== PRINCIPAL_HUE_COUNT) {
    errors.push(
      `planeDefinitions must contain ${PRINCIPAL_HUE_COUNT} planes, got ${planes.length}`,
    )
  }

  const hueToPlane = new Map<string, string>()
  for (const plane of planes) {
    if (planeIds.has(plane.id)) errors.push(`duplicate plane definition id: ${plane.id}`)
    planeIds.add(plane.id)
    if (!hueIds.has(plane.hueId)) {
      errors.push(`plane ${plane.id} references unknown hueId: ${plane.hueId}`)
    }
    if (hueToPlane.has(plane.hueId)) {
      errors.push(`multiple plane definitions for hue ${plane.hueId}`)
    }
    hueToPlane.set(plane.hueId, plane.id)
    if (plane.swatches.length !== SLOTS_PER_PLANE) {
      errors.push(
        `plane ${plane.id} must have ${SLOTS_PER_PLANE} swatches, got ${plane.swatches.length}`,
      )
    }
    validateSwatches(plane.id, plane.swatches, layout, swatchIds, errors)
  }

  for (const hue of hues) {
    if (!hueToPlane.has(hue.id)) {
      errors.push(`missing plane definition for principal hue ${hue.id}`)
    }
  }

  if (errors.length) return validationError(...errors)
  return validationOk()
}

function validateSwatches(
  planeId: string,
  swatches: PlaneSwatch[],
  layout: FixtureCatalog['planeLayout'],
  globalIds: Set<string>,
  errors: string[],
): void {
  const slots = new Set<number>()
  for (const sw of swatches) {
    if (globalIds.has(sw.id)) errors.push(`duplicate swatch id across catalog: ${sw.id}`)
    globalIds.add(sw.id)
    if (sw.planeId !== planeId) {
      errors.push(`swatch ${sw.id} planeId must be ${planeId}, got ${sw.planeId}`)
    }
    if (sw.provenance === 'HISTORICAL_MEASURED' && sw.evidenceStatus !== 'DOCUMENTED') {
      errors.push(`swatch ${sw.id}: HISTORICAL_MEASURED requires supporting DOCUMENTED evidence`)
    }
    if (slots.has(sw.slot)) errors.push(`plane ${planeId}: duplicate slot ${sw.slot}`)
    slots.add(sw.slot)
    if (sw.row < 0 || sw.row >= layout.rows || sw.column < 0 || sw.column >= layout.columns) {
      errors.push(`swatch ${sw.id}: row/column out of layout bounds`)
    }
    if (sw.slot < 1 || sw.slot > SLOTS_PER_PLANE) {
      errors.push(`swatch ${sw.id}: slot must be 1–${SLOTS_PER_PLANE}`)
    }
  }
  for (let s = 1; s <= SLOTS_PER_PLANE; s++) {
    if (!slots.has(s)) errors.push(`plane ${planeId}: missing slot ${s}`)
  }
}

function validateGrayscale(grayscale: FixtureCatalog['grayscaleDefinition']): ValidationResult {
  const errors: string[] = []
  if (grayscale.swatches.length === 0) {
    errors.push('grayscaleDefinition must contain at least one swatch')
  }
  const ids = new Set<string>()
  const slots = new Set<number>()
  for (const sw of grayscale.swatches) {
    if (ids.has(sw.id)) errors.push(`duplicate grayscale swatch id: ${sw.id}`)
    ids.add(sw.id)
    if (slots.has(sw.slot)) errors.push(`duplicate grayscale slot ${sw.slot}`)
    slots.add(sw.slot)
    if (sw.provenance === 'HISTORICAL_MEASURED') {
      errors.push(`grayscale swatch ${sw.id}: no measured values in fixtures yet`)
    }
  }
  if (errors.length) return validationError(...errors)
  return validationOk()
}

function validateGrillDefinitions(grills: FixtureCatalog['grillDefinitions']): ValidationResult {
  if (grills.length === 0) return validationError('at least one grillDefinition is required')
  const errors: string[] = []
  const ids = new Set<string>()
  for (const grill of grills) {
    if (ids.has(grill.id)) errors.push(`duplicate grill id: ${grill.id}`)
    ids.add(grill.id)
    if (grill.apertures.length === 0) {
      errors.push(`grill ${grill.id} must have at least one aperture`)
    }
    for (const ap of grill.apertures) {
      if (ap.width <= 0 || ap.height <= 0) {
        errors.push(`aperture ${ap.id}: width and height must be positive`)
      }
    }
  }
  if (errors.length) return validationError(...errors)
  return validationOk()
}