import { computed, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import { inject, provide } from 'vue'
import { useWorkspace } from './workspaceContext'
import {
  buildPaletteEntries,
  copyPaletteImageToClipboard,
  copyTextToClipboard,
  type PaletteImageSwatch,
} from '../services/export-service'
import type { CulledSwatch } from '../domain/culling/types'
import type { ExportedPaletteSwatch } from '../services/export-service'
import { hexToHsl } from '../domain/color/format'
import {
  contrastTargetCount,
  isContrastFilterActive,
  selectByLightnessContrast,
} from '../domain/color/contrast-filter'
import {
  FULL_HSL_RANGE,
  isHslFilterActive,
  matchesHslFilter,
  type HslRangeFilter,
} from '../domain/color/hsl-filter'
import { resolveGrayscaleCompositeHex } from '../domain/grayscale/composite-display'

export interface CulledPaletteRow {
  color: ExportedPaletteSwatch
  cull: CulledSwatch
}

export interface CulledDisplayPaletteContext {
  compactView: Ref<boolean>
  hslFilter: Ref<HslRangeFilter>
  contrastPercent: Ref<number>
  allPaletteRows: ComputedRef<CulledPaletteRow[]>
  paletteRows: ComputedRef<CulledPaletteRow[]>
  culledTotal: ComputedRef<number>
  hslFilteredTotal: ComputedRef<number>
  hslFilterActive: ComputedRef<boolean>
  contrastActive: ComputedRef<boolean>
  displayAdjustActive: ComputedRef<boolean>
  displayHexes: ComputedRef<string[]>
  displayHexForRow: (row: CulledPaletteRow) => string
  grayscaleCompositeMeta: (row: {
    color: { swatchId: string }
    cull: CulledSwatch
  }) => ReturnType<typeof resolveGrayscaleCompositeHex>
  resetHslFilter: () => void
  resetContrast: () => void
  resetDisplayAdjustments: () => void
  clampSaturation: () => void
  clampLightness: () => void
  copyAllHex: () => Promise<void>
  copyPaletteImage: () => Promise<void>
  copyOneHex: (hex: string) => Promise<void>
  rowAriaLabel: (row: CulledPaletteRow) => string
}

export const culledDisplayPaletteKey: InjectionKey<CulledDisplayPaletteContext> =
  Symbol('culledDisplayPalette')

const DEFAULT_CONTRAST_PERCENT = 0

export function useCulledDisplayPalette(): CulledDisplayPaletteContext {
  const {
    catalog,
    workspace,
    cullingResult,
    statusMessage,
  } = useWorkspace()

  const compactView = ref(true)
  const hslFilter = ref<HslRangeFilter>({ ...FULL_HSL_RANGE })
  const contrastPercent = ref(DEFAULT_CONTRAST_PERCENT)

  const cullBySwatchId = computed(
    () =>
      new Map(
        cullingResult.value.culledSwatches.map((c) => [c.swatchId, c] as const),
      ),
  )

  function displayHexForRow(row: CulledPaletteRow): string {
    if (row.cull.source !== 'grayscale') return row.color.hex
    return (
      resolveGrayscaleCompositeHex(catalog, workspace, row.color.swatchId)
        ?.displayHex ?? row.color.hex
    )
  }

  function grayscaleCompositeMeta(row: {
    color: { swatchId: string }
    cull: CulledSwatch
  }) {
    if (row.cull.source !== 'grayscale') return null
    return resolveGrayscaleCompositeHex(catalog, workspace, row.color.swatchId)
  }

  const allPaletteRows = computed(() =>
    buildPaletteEntries(catalog, cullingResult.value, workspace).flatMap(
      (color) => {
        const cull = cullBySwatchId.value.get(color.swatchId)
        if (!cull) return []
        return [{ color, cull }]
      },
    ),
  )

  const culledTotal = computed(() => allPaletteRows.value.length)
  const hslFilterActive = computed(() => isHslFilterActive(hslFilter.value))
  const contrastActive = computed(() =>
    isContrastFilterActive(contrastPercent.value),
  )
  const displayAdjustActive = computed(
    () => hslFilterActive.value || contrastActive.value,
  )

  const hslFilteredRows = computed(() =>
    allPaletteRows.value.filter((row) => {
      const hsl = hexToHsl(displayHexForRow(row))
      if (!hsl) return true
      return matchesHslFilter(hsl, hslFilter.value)
    }),
  )

  const hslFilteredTotal = computed(() => hslFilteredRows.value.length)

  const paletteRows = computed(() => {
    const rows = hslFilteredRows.value
    if (!contrastActive.value) return rows
    const target = contrastTargetCount(rows.length, contrastPercent.value)
    return selectByLightnessContrast(
      rows,
      (row) => hexToHsl(displayHexForRow(row))?.l ?? 50,
      target,
    )
  })

  const displayHexes = computed(() =>
    paletteRows.value.map((row) => displayHexForRow(row)),
  )

  function resetHslFilter(): void {
    hslFilter.value = { ...FULL_HSL_RANGE }
  }

  function resetContrast(): void {
    contrastPercent.value = DEFAULT_CONTRAST_PERCENT
  }

  function resetDisplayAdjustments(): void {
    resetHslFilter()
    resetContrast()
  }

  function clampSaturation(): void {
    const f = hslFilter.value
    if (f.sMin > f.sMax) hslFilter.value = { ...f, sMax: f.sMin }
  }

  function clampLightness(): void {
    const f = hslFilter.value
    if (f.lMin > f.lMax) hslFilter.value = { ...f, lMax: f.lMin }
  }

  function paletteRowsAsImageSwatches(): PaletteImageSwatch[] {
    return paletteRows.value.map((row) => ({
      hex: displayHexForRow(row),
      label: displayHexForRow(row),
    }))
  }

  async function copyAllHex(): Promise<void> {
    if (!paletteRows.value.length) {
      statusMessage.value = 'No HEX values to copy.'
      return
    }
    const text = paletteRows.value.map((row) => displayHexForRow(row)).join('\n')
    const ok = await copyTextToClipboard(text)
    statusMessage.value = ok
      ? 'Copied all culled HEX values.'
      : 'Clipboard unavailable.'
  }

  async function copyPaletteImage(): Promise<void> {
    if (!paletteRows.value.length) {
      statusMessage.value = 'No colors to copy as image.'
      return
    }
    const ok = await copyPaletteImageToClipboard(paletteRowsAsImageSwatches())
    statusMessage.value = ok
      ? 'Copied culled palette as PNG — paste into your graphics app.'
      : 'Image clipboard unavailable (try Export → PNG or use HTTPS).'
  }

  async function copyOneHex(hex: string): Promise<void> {
    const ok = await copyTextToClipboard(hex)
    statusMessage.value = ok ? `Copied ${hex}.` : 'Clipboard unavailable.'
  }

  function rowAriaLabel(row: CulledPaletteRow): string {
    const hex = displayHexForRow(row)
    return `${row.color.swatchId}, ${hex}, ${row.cull.source}, ${row.cull.selectionKind}`
  }

  return {
    compactView,
    hslFilter,
    contrastPercent,
    allPaletteRows,
    paletteRows,
    culledTotal,
    hslFilteredTotal,
    hslFilterActive,
    contrastActive,
    displayAdjustActive,
    displayHexes,
    displayHexForRow,
    grayscaleCompositeMeta,
    resetHslFilter,
    resetContrast,
    resetDisplayAdjustments,
    clampSaturation,
    clampLightness,
    copyAllHex,
    copyPaletteImage,
    copyOneHex,
    rowAriaLabel,
  }
}

export function provideCulledDisplayPalette(): CulledDisplayPaletteContext {
  const ctx = useCulledDisplayPalette()
  provide(culledDisplayPaletteKey, ctx)
  return ctx
}

export function useCulledDisplayPaletteInject(): CulledDisplayPaletteContext {
  const ctx = inject(culledDisplayPaletteKey)
  if (!ctx) {
    throw new Error(
      'useCulledDisplayPaletteInject() requires provideCulledDisplayPalette()',
    )
  }
  return ctx
}