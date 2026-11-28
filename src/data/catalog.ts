import { CATALOG_SCHEMA_VERSION } from '../domain/constants'
import { validateCatalog } from '../domain/validation/catalog'
import type { FixtureCatalog } from '../domain/types'
import { grillDefinitions } from './grill-definitions'
import { grayscaleDefinition } from './grayscale-definitions'
import { harmonyRelationships } from './harmony-relationships'
import { DEFAULT_PLANE_LAYOUT } from './initial-plane-layout'
import { planeDefinitions } from './plane-definitions'
import { principalHues } from './principal-hues'

export const fixtureCatalog: FixtureCatalog = {
  schemaVersion: CATALOG_SCHEMA_VERSION,
  principalHues,
  harmonyRelationships,
  planeLayout: DEFAULT_PLANE_LAYOUT,
  planeDefinitions,
  grayscaleDefinition,
  grillDefinitions,
}

const catalogValidation = validateCatalog(fixtureCatalog)
if (!catalogValidation.ok) {
  throw new Error(
    `Fixture catalog failed validation:\n${catalogValidation.errors.join('\n')}`,
  )
}

export function getFixtureCatalog(): Readonly<FixtureCatalog> {
  return fixtureCatalog
}