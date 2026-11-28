import type { PrincipalHue } from '../domain/types'

/**
 * Eleven principal hues — explicit angles (not 12×30° sectors).
 * Labels are provisional RECONSTRUCTION until SRC-CO-1950 / manual confirms order.
 */
export const principalHues: PrincipalHue[] = [
  {
    id: 'hue-red',
    label: 'Red',
    angleDegrees: 0,
    displayColor: '#c43d3d',
    evidenceStatus: 'RECONSTRUCTION',
    notes: 'Label and angle provisional.',
  },
  {
    id: 'hue-red-orange',
    label: 'Red-orange',
    angleDegrees: 27,
    displayColor: '#c65a2e',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-orange',
    label: 'Orange',
    angleDegrees: 54,
    displayColor: '#c97a1e',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-yellow',
    label: 'Yellow',
    angleDegrees: 76,
    displayColor: '#c9b01a',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-yellow-green',
    label: 'Yellow-green',
    angleDegrees: 101,
    displayColor: '#7fa824',
    evidenceStatus: 'RECONSTRUCTION',
    notes: 'Referenced in SRC-VIDEO-G5ZQ harmony examples.',
  },
  {
    id: 'hue-green',
    label: 'Green',
    angleDegrees: 128,
    displayColor: '#2f9a4a',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-blue-green',
    label: 'Blue-green',
    angleDegrees: 162,
    displayColor: '#1f9a8a',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-turquoise',
    label: 'Turquoise',
    angleDegrees: 193,
    displayColor: '#1a9eb5',
    evidenceStatus: 'RECONSTRUCTION',
    notes: 'Referenced in SRC-VIDEO-G5ZQ harmony examples.',
  },
  {
    id: 'hue-blue',
    label: 'Blue',
    angleDegrees: 224,
    displayColor: '#2f5fc9',
    evidenceStatus: 'RECONSTRUCTION',
    notes: 'Referenced in SRC-VIDEO-G5ZQ harmony examples.',
  },
  {
    id: 'hue-blue-violet',
    label: 'Blue-violet',
    angleDegrees: 261,
    displayColor: '#5a45b5',
    evidenceStatus: 'RECONSTRUCTION',
  },
  {
    id: 'hue-violet',
    label: 'Violet',
    angleDegrees: 299,
    displayColor: '#8a3dad',
    evidenceStatus: 'RECONSTRUCTION',
  },
]