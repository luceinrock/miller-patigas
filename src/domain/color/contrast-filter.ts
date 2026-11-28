export const CONTRAST_FILTER_MIN_KEEP = 2

/**
 * How many culled colors to keep after contrast filtering.
 * 0% → all; 100% → {@link CONTRAST_FILTER_MIN_KEEP} (lightest + darkest by HSL L).
 */
export function contrastTargetCount(
  total: number,
  contrastPercent: number,
): number {
  if (total <= CONTRAST_FILTER_MIN_KEEP) return total
  if (contrastPercent <= 0) return total
  if (contrastPercent >= 100) return CONTRAST_FILTER_MIN_KEEP
  const kept = Math.round(total * (1 - contrastPercent / 100))
  return Math.min(total, Math.max(CONTRAST_FILTER_MIN_KEEP, kept))
}

/**
 * Keep {@link targetCount} colors with the lowest and highest lightness (HSL L).
 * Ties at the tails are kept in stable-sorted order.
 */
export function selectByLightnessContrast<T>(
  items: readonly T[],
  lightnessOf: (item: T) => number,
  targetCount: number,
): T[] {
  if (items.length <= targetCount) return [...items]
  if (targetCount <= CONTRAST_FILTER_MIN_KEEP) {
    const sorted = stableSortByLightness(items, lightnessOf)
    const minL = lightnessOf(sorted[0]!)
    const maxL = lightnessOf(sorted[sorted.length - 1]!)
    if (minL === maxL) return [sorted[0]!]
    return sorted.filter((item) => {
      const l = lightnessOf(item)
      return l === minL || l === maxL
    })
  }

  const sorted = stableSortByLightness(items, lightnessOf)
  const lowTake = Math.ceil(targetCount / 2)
  const highTake = targetCount - lowTake
  const picked = new Set<T>()
  for (let i = 0; i < lowTake; i++) picked.add(sorted[i]!)
  for (let j = 0; j < highTake; j++) {
    picked.add(sorted[sorted.length - 1 - j]!)
  }
  return sorted.filter((item) => picked.has(item))
}

function stableSortByLightness<T>(
  items: readonly T[],
  lightnessOf: (item: T) => number,
): T[] {
  return items
    .map((item, index) => ({ item, index, l: lightnessOf(item) }))
    .sort((a, b) => a.l - b.l || a.index - b.index)
    .map((row) => row.item)
}

export function isContrastFilterActive(contrastPercent: number): boolean {
  return contrastPercent > 0
}