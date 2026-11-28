import type { ConvexPolygon } from '../../domain/geometry/types'

export function polygonPointsString(polygon: ConvexPolygon): string {
  return polygon.map((p) => `${p.x},${p.y}`).join(' ')
}