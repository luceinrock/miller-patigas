import type { Hsl } from './format'

export interface HslRangeFilter {
  hMin: number
  hMax: number
  sMin: number
  sMax: number
  lMin: number
  lMax: number
}

export const FULL_HSL_RANGE: HslRangeFilter = {
  hMin: 0,
  hMax: 360,
  sMin: 0,
  sMax: 100,
  lMin: 0,
  lMax: 100,
}

export function isHslFilterActive(filter: HslRangeFilter): boolean {
  return (
    filter.hMin !== FULL_HSL_RANGE.hMin ||
    filter.hMax !== FULL_HSL_RANGE.hMax ||
    filter.sMin !== FULL_HSL_RANGE.sMin ||
    filter.sMax !== FULL_HSL_RANGE.sMax ||
    filter.lMin !== FULL_HSL_RANGE.lMin ||
    filter.lMax !== FULL_HSL_RANGE.lMax
  )
}

function hueInRange(h: number, min: number, max: number): boolean {
  if (min <= max) {
    return h >= min && h <= max
  }
  return h >= min || h <= max
}

function scalarInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max
}

export function matchesHslFilter(hsl: Hsl, filter: HslRangeFilter): boolean {
  return (
    hueInRange(hsl.h, filter.hMin, filter.hMax) &&
    scalarInRange(hsl.s, filter.sMin, filter.sMax) &&
    scalarInRange(hsl.l, filter.lMin, filter.lMax)
  )
}