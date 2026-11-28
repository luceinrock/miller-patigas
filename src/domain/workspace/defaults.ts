import type { GrillTransform } from '../types'
import { GRAYSCALE_STACK_ON_TOP } from '../matrix/layer-order'

export const WORKSPACE_SCHEMA_VERSION = 1 as const

export const DEFAULT_GRILL_TRANSFORM: GrillTransform = {
  translateX: 0,
  translateY: 0,
  rotationDegrees: 0,
  mirroredX: false,
  mirroredY: false,
}

export const DEFAULT_GRAYSCALE_PLACEMENT = {
  grayscaleX: 200,
  grayscaleY: 28,
  grayscaleOrientationDegrees: 0,
  grayscaleOpacity: 1,
  grayscaleStackIndex: GRAYSCALE_STACK_ON_TOP,
  grayscaleVisible: true,
  richerPlaneColors: false,
} as const