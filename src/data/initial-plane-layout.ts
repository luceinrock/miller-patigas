import type { PlaneLayoutTemplate } from '../domain/types'

/** Provisional 3×5 grid; not confirmed against physical plane cards. */
export const DEFAULT_PLANE_LAYOUT: PlaneLayoutTemplate = {
  id: 'plane-layout-3x5-v1',
  rows: 3,
  columns: 5,
  evidenceStatus: 'RECONSTRUCTION',
  notes: 'Fifteen slots in three rows of five. Replace when primary source confirms layout.',
}