import type { ColorCullerWorkspace } from '../types'

export const GRAYSCALE_STACK_ON_TOP = -1 as const

export function effectiveGrayscaleStackIndex(workspace: ColorCullerWorkspace): number {
  const n = workspace.planeInstances.length
  const idx = workspace.grayscaleStackIndex
  if (idx === GRAYSCALE_STACK_ON_TOP || idx > n) return n
  if (idx < 0) return n
  return Math.floor(idx)
}

export type MatrixLayerToken =
  | { kind: 'plane'; instanceId: string }
  | { kind: 'grayscale' }

/** Bottom-to-top SVG paint order. */
export function buildMatrixLayerOrder(
  workspace: ColorCullerWorkspace,
): MatrixLayerToken[] {
  const planes = workspace.planeInstances.map((p) => ({
    kind: 'plane' as const,
    instanceId: p.instanceId,
  }))
  const n = planes.length
  const grayIndex = effectiveGrayscaleStackIndex(workspace)
  const tokens: MatrixLayerToken[] = []
  if (!workspace.grayscaleVisible) {
    return planes
  }
  for (let i = 0; i < n; i++) {
    if (grayIndex === i) tokens.push({ kind: 'grayscale' })
    tokens.push(planes[i]!)
  }
  if (grayIndex === n) tokens.push({ kind: 'grayscale' })
  return tokens
}

export function clampGrayscaleStackIndex(
  index: number,
  planeCount: number,
): number {
  if (index === GRAYSCALE_STACK_ON_TOP) return GRAYSCALE_STACK_ON_TOP
  return Math.min(Math.max(0, Math.floor(index)), planeCount)
}