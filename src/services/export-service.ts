import type { CullingResult, CulledSwatch } from '../domain/culling/types'
import { hexToHslCss, hexToRgbCss, swatchIdToCssVarName } from '../domain/color/format'
import type {
  ColorCullerWorkspace,
  ColorProvenance,
  EvidenceStatus,
  FixtureCatalog,
  PersistedWorkspace,
} from '../domain/types'
import { resolveEffectiveSwatchHex } from '../domain/plane/display-hex'

export interface ExportedPaletteSwatch {
  swatchId: string
  hex: string
  rgb: string | null
  hsl: string | null
  provenance: ColorProvenance
  evidenceStatus: EvidenceStatus
  source: CulledSwatch['source']
  selectionKind: CulledSwatch['selectionKind']
}

export interface WorkspaceExportDocument {
  exportedAt: string
  catalogSchemaVersion: number
  workspace: PersistedWorkspace
  culling: CullingResult
  palette: ExportedPaletteSwatch[]
}

export function resolveSwatchHex(
  catalog: FixtureCatalog,
  swatchId: string,
  workspace?: ColorCullerWorkspace,
): {
  hex: string
  provenance: ColorProvenance
  evidenceStatus: EvidenceStatus
} | null {
  const displayHex = workspace
    ? resolveEffectiveSwatchHex(catalog, workspace, swatchId)
    : null
  for (const plane of catalog.planeDefinitions) {
    const sw = plane.swatches.find((s) => s.id === swatchId)
    if (sw) {
      return {
        hex: displayHex ?? sw.hex,
        provenance: sw.provenance,
        evidenceStatus: sw.evidenceStatus,
      }
    }
  }
  const gray = catalog.grayscaleDefinition.swatches.find((s) => s.id === swatchId)
  if (gray) {
    return {
      hex: gray.hex,
      provenance: gray.provenance,
      evidenceStatus: gray.evidenceStatus,
    }
  }
  return null
}

export function buildPaletteEntries(
  catalog: FixtureCatalog,
  culling: CullingResult,
  workspace?: ColorCullerWorkspace,
): ExportedPaletteSwatch[] {
  return culling.culledSwatches.flatMap((entry) => {
    const color = resolveSwatchHex(catalog, entry.swatchId, workspace)
    if (!color) return []
    return [
      {
        swatchId: entry.swatchId,
        hex: color.hex,
        rgb: hexToRgbCss(color.hex),
        hsl: hexToHslCss(color.hex),
        provenance: color.provenance,
        evidenceStatus: color.evidenceStatus,
        source: entry.source,
        selectionKind: entry.selectionKind,
      },
    ]
  })
}

export function buildWorkspaceExportDocument(
  catalog: FixtureCatalog,
  workspace: PersistedWorkspace,
  culling: CullingResult,
): WorkspaceExportDocument {
  return {
    exportedAt: new Date().toISOString(),
    catalogSchemaVersion: catalog.schemaVersion,
    workspace,
    culling,
    palette: buildPaletteEntries(catalog, culling),
  }
}

export function workspaceExportToJson(document: WorkspaceExportDocument): string {
  return JSON.stringify(document, null, 2)
}

export function paletteToCssVariables(palette: ExportedPaletteSwatch[]): string {
  const header = [
    '/* Miller-Patigas Color Culler — culled palette (screen values; not historical pigments) */',
    ':root {',
  ]
  const lines = palette.map((sw) => {
    const name = swatchIdToCssVarName(sw.swatchId)
    return `  ${name}: ${sw.hex};`
  })
  const footer = ['}', '']
  return [...header, ...lines, ...footer].join('\n')
}

export function paletteHexList(palette: ExportedPaletteSwatch[]): string {
  return palette.map((sw) => sw.hex).join('\n')
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }
  return false
}

export interface PaletteImageSwatch {
  hex: string
  label?: string
}

export interface PaletteImageOptions {
  swatchSize?: number
  gap?: number
  padding?: number
  columns?: number
  showLabels?: boolean
  background?: string
}

const DEFAULT_PALETTE_IMAGE: Required<
  Pick<
    PaletteImageOptions,
    'swatchSize' | 'gap' | 'padding' | 'showLabels' | 'background'
  >
> = {
  swatchSize: 52,
  gap: 6,
  padding: 12,
  showLabels: true,
  background: '#ffffff',
}

export function paletteImageLayout(
  swatchCount: number,
  options: PaletteImageOptions = {},
): { width: number; height: number; columns: number; rows: number } {
  if (swatchCount <= 0) {
    return { width: 0, height: 0, columns: 0, rows: 0 }
  }
  const swatchSize = options.swatchSize ?? DEFAULT_PALETTE_IMAGE.swatchSize
  const gap = options.gap ?? DEFAULT_PALETTE_IMAGE.gap
  const padding = options.padding ?? DEFAULT_PALETTE_IMAGE.padding
  const showLabels = options.showLabels ?? DEFAULT_PALETTE_IMAGE.showLabels
  const labelHeight = showLabels ? 14 : 0
  const cellH = swatchSize + labelHeight
  const columns =
    options.columns ??
    Math.min(14, Math.max(1, Math.ceil(Math.sqrt(swatchCount * 1.6))))
  const rows = Math.ceil(swatchCount / columns)
  const width = padding * 2 + columns * swatchSize + (columns - 1) * gap
  const height = padding * 2 + rows * cellH + (rows - 1) * gap
  return { width, height, columns, rows }
}

export function renderPaletteImageCanvas(
  swatches: readonly PaletteImageSwatch[],
  options: PaletteImageOptions = {},
): HTMLCanvasElement | null {
  if (swatches.length === 0) return null
  const swatchSize = options.swatchSize ?? DEFAULT_PALETTE_IMAGE.swatchSize
  const gap = options.gap ?? DEFAULT_PALETTE_IMAGE.gap
  const padding = options.padding ?? DEFAULT_PALETTE_IMAGE.padding
  const showLabels = options.showLabels ?? DEFAULT_PALETTE_IMAGE.showLabels
  const background = options.background ?? DEFAULT_PALETTE_IMAGE.background
  const labelHeight = showLabels ? 14 : 0
  const cellH = swatchSize + labelHeight
  const { width, height, columns } = paletteImageLayout(swatches.length, options)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)

  if (showLabels) {
    ctx.fillStyle = '#1a181c'
    ctx.font = '10px ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
  }

  for (let i = 0; i < swatches.length; i++) {
    const sw = swatches[i]!
    const col = i % columns
    const row = Math.floor(i / columns)
    const x = padding + col * (swatchSize + gap)
    const y = padding + row * (cellH + gap)

    ctx.fillStyle = sw.hex
    ctx.fillRect(x, y, swatchSize, swatchSize)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, swatchSize - 1, swatchSize - 1)

    if (showLabels) {
      const label = sw.label ?? sw.hex
      ctx.fillStyle = '#1a181c'
      ctx.fillText(label, x + swatchSize / 2, y + swatchSize + 2)
    }
  }

  return canvas
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}

export async function copyPaletteImageToClipboard(
  swatches: readonly PaletteImageSwatch[],
  options: PaletteImageOptions = {},
): Promise<boolean> {
  if (swatches.length === 0) return false
  const canvas = renderPaletteImageCanvas(swatches, options)
  if (!canvas) return false
  const blob = await canvasToPngBlob(canvas)
  if (!blob) return false
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false
  }
  await navigator.clipboard.write([
    new ClipboardItem({
      'image/png': blob,
    }),
  ])
  return true
}

export function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
): boolean {
  const dataUrl = canvas.toDataURL('image/png')
  const anchor = document.createElement('a')
  anchor.href = dataUrl
  anchor.download = filename
  anchor.click()
  return true
}

export function paletteToImageSwatches(
  palette: ExportedPaletteSwatch[],
): PaletteImageSwatch[] {
  return palette.map((sw) => ({ hex: sw.hex, label: sw.hex }))
}

export function downloadPalettePng(
  palette: ExportedPaletteSwatch[],
  filename: string,
): boolean {
  const canvas = renderPaletteImageCanvas(paletteToImageSwatches(palette))
  if (!canvas) return false
  return downloadCanvasPng(canvas, filename)
}