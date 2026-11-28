import type { GrillAperture, GrillDefinition, GrillTransform } from '../types'
import { grillLocalToWorld, grillPivotFromBounds } from '../geometry/transform'
import { rectToLocalPolygon } from '../geometry/polygon'
import type { ConvexPolygon } from '../geometry/types'

export function grillDefinitionBounds(definition: GrillDefinition): {
  minX: number
  minY: number
  maxX: number
  maxY: number
} {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const ap of definition.apertures) {
    minX = Math.min(minX, ap.x)
    minY = Math.min(minY, ap.y)
    maxX = Math.max(maxX, ap.x + ap.width)
    maxY = Math.max(maxY, ap.y + ap.height)
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 }
  }
  return { minX, minY, maxX, maxY }
}

export function computeGrillPivot(definition: GrillDefinition): { x: number; y: number } {
  const b = grillDefinitionBounds(definition)
  return grillPivotFromBounds(b.minX, b.minY, b.maxX, b.maxY)
}

export function apertureToWorldPolygon(
  aperture: GrillAperture,
  pivot: { x: number; y: number },
  transform: GrillTransform,
): ConvexPolygon {
  const local = rectToLocalPolygon({
    x: aperture.x,
    y: aperture.y,
    width: aperture.width,
    height: aperture.height,
  })
  return local.map((p) =>
    grillLocalToWorld(p.x, p.y, pivot, transform),
  )
}

export function allApertureWorldPolygons(
  definition: GrillDefinition,
  transform: GrillTransform,
): ConvexPolygon[] {
  const pivot = computeGrillPivot(definition)
  return definition.apertures.map((ap) =>
    apertureToWorldPolygon(ap, pivot, transform),
  )
}