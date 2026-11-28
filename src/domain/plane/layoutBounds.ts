import { CHIP_GAP, CHIP_SIZE } from '../geometry/constants'

export function planeGridPixelSize(
  rows: number,
  columns: number,
): { width: number; height: number } {
  return {
    width: columns * CHIP_SIZE + Math.max(0, columns - 1) * CHIP_GAP,
    height: rows * CHIP_SIZE + Math.max(0, rows - 1) * CHIP_GAP,
  }
}