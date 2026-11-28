import { CHIP_GAP, CHIP_SIZE } from '../geometry/constants'
import { chipLocalPolygonAt, planePolygonToWorld } from '../geometry/polygon'
import type { ConvexPolygon } from '../geometry/types'
import type { PlaneSwatch, WorkspacePlaneInstance } from '../types'

export interface SwatchInWorkspace {
  swatchId: string
  planeDefinitionId: string
  planeInstanceId: string
  source: 'hue-plane'
  polygon: ConvexPolygon
}

export function swatchLocalPolygon(swatch: PlaneSwatch): ConvexPolygon {
  return chipLocalPolygonAt(swatch.column, swatch.row, CHIP_SIZE, CHIP_GAP)
}

export function placeSwatchInWorkspace(
  swatch: PlaneSwatch,
  planeDefinitionId: string,
  instance: WorkspacePlaneInstance,
): SwatchInWorkspace {
  const local = swatchLocalPolygon(swatch)
  const polygon = planePolygonToWorld(
    local,
    instance.orientationDegrees,
    instance.x,
    instance.y,
  )
  return {
    swatchId: swatch.id,
    planeDefinitionId,
    planeInstanceId: instance.instanceId,
    source: 'hue-plane',
    polygon,
  }
}