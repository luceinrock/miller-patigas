import type { GrillTransform } from '../types'
import type { Point2 } from './types'

export const DEGREES_CLOCKWISE = true

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/** Rotate (px, py) clockwise around (ox, oy). */
export function rotatePointClockwise(
  px: number,
  py: number,
  ox: number,
  oy: number,
  degrees: number,
): Point2 {
  const dx = px - ox
  const dy = py - oy
  if (degrees === 0) return { x: ox + dx, y: oy + dy }
  const rad = degreesToRadians(degrees)
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  /** Clockwise on screen (+Y down); same as SVG positive `rotate()`. */
  const rx = dx * cos - dy * sin
  const ry = dx * sin + dy * cos
  return { x: ox + rx, y: oy + ry }
}

export function translatePoint(p: Point2, tx: number, ty: number): Point2 {
  return { x: p.x + tx, y: p.y + ty }
}

/** Angle from origin to point, degrees 0–360, clockwise-positive like SVG `rotate()`. */
export function angleDegreesFromOriginClockwise(
  px: number,
  py: number,
  ox: number,
  oy: number,
): number {
  const rad = Math.atan2(py - oy, px - ox)
  let deg = (rad * 180) / Math.PI
  if (deg < 0) deg += 360
  return deg
}

export function shortestAngleDeltaDegrees(from: number, to: number): number {
  let d = to - from
  while (d > 180) d -= 360
  while (d < -180) d += 360
  return d
}

/** Plane local chip space → workspace (rotate at origin, then translate). */
export function planeLocalToWorld(
  localX: number,
  localY: number,
  orientationDegrees: number,
  workspaceX: number,
  workspaceY: number,
): Point2 {
  const rotated = rotatePointClockwise(
    localX,
    localY,
    0,
    0,
    orientationDegrees,
  )
  return translatePoint(rotated, workspaceX, workspaceY)
}

export function grillPivotFromBounds(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): Point2 {
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
}

/** Grill-local point → workspace using §docs/geometry.md order. */
export function grillLocalToWorld(
  localX: number,
  localY: number,
  pivot: Point2,
  transform: GrillTransform,
): Point2 {
  let dx = localX - pivot.x
  let dy = localY - pivot.y
  if (transform.mirroredX) dx = -dx
  if (transform.mirroredY) dy = -dy
  const rotated = rotatePointClockwise(
    pivot.x + dx,
    pivot.y + dy,
    pivot.x,
    pivot.y,
    transform.rotationDegrees,
  )
  return translatePoint(rotated, transform.translateX, transform.translateY)
}