import type { GrillTransform } from '../types'
import { computeGrillPivot } from '../grill/workspace'
import type { GrillDefinition } from '../types'
import { degreesToRadians } from './transform'

/**
 * SVG transform string for a grill group: translate to pivot, rotate, mirror as scale,
 * translate back, then workspace translate. Uses same pivot and clockwise rotation as culling.
 */
export function grillToSvgTransform(
  definition: GrillDefinition,
  transform: GrillTransform,
): string {
  const pivot = computeGrillPivot(definition)
  const sx = transform.mirroredX ? -1 : 1
  const sy = transform.mirroredY ? -1 : 1
  const parts = [
    `translate(${transform.translateX} ${transform.translateY})`,
    `translate(${pivot.x} ${pivot.y})`,
    `rotate(${transform.rotationDegrees})`,
    `scale(${sx} ${sy})`,
    `translate(${-pivot.x} ${-pivot.y})`,
  ]
  return parts.join(' ')
}

/** SVG transform for a plane instance at (x,y) with clockwise orientation. */
export function planeInstanceToSvgTransform(
  x: number,
  y: number,
  orientationDegrees: number,
): string {
  if (orientationDegrees === 0) {
    return `translate(${x} ${y})`
  }
  return `translate(${x} ${y}) rotate(${orientationDegrees})`
}

/** Expose radians helper for SVG-dependent UI if needed (clockwise degrees). */
export function clockwiseRotationRadians(degrees: number): number {
  return degreesToRadians(degrees)
}