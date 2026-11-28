import { SLOTS_PER_PLANE } from '../constants'
import { placeholderHexFromHue } from '../color/placeholder'
import type { PlaneLayoutTemplate, PlaneSwatch } from '../types'

export function buildPlaneSwatches(
  planeDefinitionId: string,
  hueAngleDegrees: number,
  layout: PlaneLayoutTemplate,
): PlaneSwatch[] {
  const { rows, columns } = layout
  if (rows * columns !== SLOTS_PER_PLANE) {
    throw new Error(
      `Plane layout ${layout.id} must have ${SLOTS_PER_PLANE} slots (${rows}×${columns} = ${rows * columns})`,
    )
  }

  const swatches: PlaneSwatch[] = []
  let slot = 1
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      swatches.push({
        id: `${planeDefinitionId}-slot-${slot}`,
        planeId: planeDefinitionId,
        slot,
        row,
        column,
        hex: placeholderHexFromHue(hueAngleDegrees, slot),
        provenance: 'GENERATED_PLACEHOLDER',
        evidenceStatus: 'RECONSTRUCTION',
        notes: 'Provisional screen chip; not a measured historical pigment.',
      })
      slot++
    }
  }
  return swatches
}