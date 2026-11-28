import { buildPlaneSwatches } from '../domain/plane/buildSwatches'
import type { HuePlaneDefinition } from '../domain/types'
import { DEFAULT_PLANE_LAYOUT } from './initial-plane-layout'
import { principalHues } from './principal-hues'

export const planeDefinitions: HuePlaneDefinition[] = principalHues.map(
  (hue) => {
    const id = `plane-${hue.id}`
    return {
      id,
      hueId: hue.id,
      evidenceStatus: 'RECONSTRUCTION',
      swatches: buildPlaneSwatches(id, hue.angleDegrees, DEFAULT_PLANE_LAYOUT),
    }
  },
)