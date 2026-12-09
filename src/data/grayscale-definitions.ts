import { grayscalePlaceholderHex } from '../domain/color/placeholder'
import type { GrayscaleDefinition } from '../domain/types'

const GRAYSCALE_STEPS = 7

function buildGrayscaleSwatches(): GrayscaleDefinition['swatches'] {
  return Array.from({ length: GRAYSCALE_STEPS }, (_, i) => {
    const slot = i + 1
    return {
      id: `grayscale-slot-${slot}`,
      slot,
      row: 0,
      column: i,
      hex: grayscalePlaceholderHex(slot, GRAYSCALE_STEPS),
      provenance: 'GENERATED_PLACEHOLDER' as const,
      evidenceStatus: 'RECONSTRUCTION' as const,
      notes: 'Provisional gray steps; division count not historically verified.',
    }
  })
}

export const grayscaleDefinition: GrayscaleDefinition = {
  id: 'grayscale-default-v1',
  swatches: buildGrayscaleSwatches(),
  evidenceStatus: 'RECONSTRUCTION',
  notes:
    'Seven-step row (black→white) placeholder until primary source confirms grayscale layout.',
}