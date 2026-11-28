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

const PNG_SWATCH = 28
const PNG_GAP = 4
const PNG_PADDING = 8

export function downloadPalettePng(palette: ExportedPaletteSwatch[], filename: string): boolean {
  if (palette.length === 0) return false
  const width =
    PNG_PADDING * 2 + palette.length * PNG_SWATCH + (palette.length - 1) * PNG_GAP
  const height = PNG_PADDING * 2 + PNG_SWATCH
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return false
  ctx.fillStyle = '#f8f6f1'
  ctx.fillRect(0, 0, width, height)
  let x = PNG_PADDING
  for (const sw of palette) {
    ctx.fillStyle = sw.hex
    ctx.strokeStyle = '#333'
    ctx.lineWidth = 1
    ctx.fillRect(x, PNG_PADDING, PNG_SWATCH, PNG_SWATCH)
    ctx.strokeRect(x, PNG_PADDING, PNG_SWATCH, PNG_SWATCH)
    x += PNG_SWATCH + PNG_GAP
  }
  const dataUrl = canvas.toDataURL('image/png')
  const anchor = document.createElement('a')
  anchor.href = dataUrl
  anchor.download = filename
  anchor.click()
  return true
}