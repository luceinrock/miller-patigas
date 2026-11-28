import type { AxisAlignedRect, ConvexPolygon } from './types'
import { rotatePointClockwise, translatePoint } from './transform'

export function rectToLocalPolygon(rect: AxisAlignedRect): ConvexPolygon {
  const { x, y, width, height } = rect
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ]
}

export function chipLocalPolygonAt(
  column: number,
  row: number,
  chipSize: number,
  chipGap: number,
): ConvexPolygon {
  return rectToLocalPolygon({
    x: column * (chipSize + chipGap),
    y: row * (chipSize + chipGap),
    width: chipSize,
    height: chipSize,
  })
}

export function planePolygonToWorld(
  polygon: ConvexPolygon,
  orientationDegrees: number,
  workspaceX: number,
  workspaceY: number,
): ConvexPolygon {
  return polygon.map((p) => {
    const r = rotatePointClockwise(p.x, p.y, 0, 0, orientationDegrees)
    return translatePoint(r, workspaceX, workspaceY)
  })
}

/** Separating axis test for two convex polygons (any overlap). */
export function convexPolygonsOverlap(a: ConvexPolygon, b: ConvexPolygon): boolean {
  if (a.length < 3 || b.length < 3) return false
  return overlapOnAxes(a, b) && overlapOnAxes(b, a)
}

function overlapOnAxes(polyA: ConvexPolygon, polyB: ConvexPolygon): boolean {
  const n = polyA.length
  for (let i = 0; i < n; i++) {
    const p1 = polyA[i]
    const p2 = polyA[(i + 1) % n]
    if (!p1 || !p2) continue
    const edgeX = p2.x - p1.x
    const edgeY = p2.y - p1.y
    const axisX = -edgeY
    const axisY = edgeX
    const len = Math.hypot(axisX, axisY)
    if (len === 0) continue
    const nx = axisX / len
    const ny = axisY / len
    const [minA, maxA] = project(polyA, nx, ny)
    const [minB, maxB] = project(polyB, nx, ny)
    if (maxA < minB || maxB < minA) return false
  }
  return true
}

export function polygonCentroid(poly: ConvexPolygon): { x: number; y: number } {
  let sx = 0
  let sy = 0
  for (const p of poly) {
    sx += p.x
    sy += p.y
  }
  const n = poly.length || 1
  return { x: sx / n, y: sy / n }
}

/** Ray-casting point-in-polygon for convex (and simple) rings. */
export function pointInConvexPolygon(
  point: { x: number; y: number },
  poly: ConvexPolygon,
): boolean {
  if (poly.length < 3) return false
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const pi = poly[i]
    const pj = poly[j]
    if (!pi || !pj) continue
    const intersects =
      pi.y > point.y !== pj.y > point.y &&
      point.x <
        ((pj.x - pi.x) * (point.y - pi.y)) / (pj.y - pi.y) + pi.x
    if (intersects) inside = !inside
  }
  return inside
}

function project(poly: ConvexPolygon, nx: number, ny: number): [number, number] {
  let min = Infinity
  let max = -Infinity
  for (const p of poly) {
    const d = p.x * nx + p.y * ny
    min = Math.min(min, d)
    max = Math.max(max, d)
  }
  return [min, max]
}