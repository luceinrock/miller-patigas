import type { GrillDefinition } from '../domain/types'

/** Provisional grill pattern for development; not verified against hardware. */
export const grillDefinitions: GrillDefinition[] = [
  {
    id: 'grill-default-v1',
    evidenceStatus: 'RECONSTRUCTION',
    notes: 'Rectangular apertures in workspace units; spacing provisional.',
    apertures: [
      { id: 'aperture-a', x: 40, y: 40, width: 36, height: 36 },
      { id: 'aperture-b', x: 90, y: 40, width: 36, height: 36 },
      { id: 'aperture-c', x: 65, y: 88, width: 36, height: 36 },
    ],
  },
]