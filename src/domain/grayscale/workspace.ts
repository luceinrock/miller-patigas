import { CHIP_GAP, CHIP_SIZE } from '../geometry/constants'
import { chipLocalPolygonAt, planePolygonToWorld } from '../geometry/polygon'
import type { ConvexPolygon } from '../geometry/types'
import type { GrayscaleSwatch } from '../types'

export interface GrayscaleSwatchInWorkspace {
  swatchId: string
  source: 'grayscale'
  polygon: ConvexPolygon
}

export function placeGrayscaleSwatch(
  swatch: GrayscaleSwatch,
  workspaceX: number,
  workspaceY: number,
  orientationDegrees: number,
): GrayscaleSwatchInWorkspace {
  const local = chipLocalPolygonAt(swatch.column, swatch.row, CHIP_SIZE, CHIP_GAP)
  const polygon = planePolygonToWorld(
    local,
    orientationDegrees,
    workspaceX,
    workspaceY,
  )
  return {
    swatchId: swatch.id,
    source: 'grayscale',
    polygon,
  }
}