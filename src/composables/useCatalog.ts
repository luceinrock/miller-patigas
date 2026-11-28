import { getFixtureCatalog } from '../data/catalog'
import type { FixtureCatalog } from '../domain/types'

let cached: Readonly<FixtureCatalog> | undefined

/** Read-only access to the validated fixture catalog. */
export function useCatalog(): Readonly<FixtureCatalog> {
  if (!cached) cached = getFixtureCatalog()
  return cached
}