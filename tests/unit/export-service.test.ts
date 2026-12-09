import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { runCulling } from '../../src/domain/culling/engine'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'
import {
  buildWorkspaceExportDocument,
  paletteHexList,
  paletteImageLayout,
  paletteToCssVariables,
  resolveSwatchHex,
  workspaceExportToJson,
} from '../../src/services/export-service'
import type { PersistedWorkspace } from '../../src/domain/types'

describe('export service', () => {
  const catalog = getFixtureCatalog()

  it('builds JSON export with palette colors', () => {
    const ws = createEmptyWorkspace(catalog, 'Export test')
    ws.planeInstances = [
      {
        instanceId: 'i',
        planeDefinitionId: 'plane-hue-red',
        x: 40,
        y: 40,
        orientationDegrees: 0,
      },
    ]
    const culling = runCulling(catalog, ws)
    const doc = buildWorkspaceExportDocument(
      catalog,
      ws as unknown as PersistedWorkspace,
      culling,
    )
    const json = workspaceExportToJson(doc)
    expect(json).toContain('"workspace"')
    expect(json).toContain('"palette"')
    expect(doc.palette.length).toBe(culling.culledSwatches.length)
  })

  it('emits CSS variables for culled swatches', () => {
    const color = resolveSwatchHex(catalog, 'plane-hue-red-slot-1')
    expect(color?.hex).toMatch(/^#/)
    const css = paletteToCssVariables([
      {
        swatchId: 'plane-hue-red-slot-1',
        hex: color!.hex,
        rgb: null,
        hsl: null,
        provenance: 'GENERATED_PLACEHOLDER',
        evidenceStatus: 'RECONSTRUCTION',
        source: 'hue-plane',
        selectionKind: 'automatic',
      },
    ])
    expect(css).toContain('--mcc-plane-hue-red-slot-1')
    expect(css).toContain(color!.hex)
  })

  it('lists HEX values one per line', () => {
    const list = paletteHexList([
      {
        swatchId: 'a',
        hex: '#111111',
        rgb: null,
        hsl: null,
        provenance: 'GENERATED_PLACEHOLDER',
        evidenceStatus: 'RECONSTRUCTION',
        source: 'hue-plane',
        selectionKind: 'automatic',
      },
      {
        swatchId: 'b',
        hex: '#222222',
        rgb: null,
        hsl: null,
        provenance: 'GENERATED_PLACEHOLDER',
        evidenceStatus: 'RECONSTRUCTION',
        source: 'grayscale',
        selectionKind: 'manual-include',
      },
    ])
    expect(list).toBe('#111111\n#222222')
  })

  it('layouts palette images in a grid with labels', () => {
    const layout = paletteImageLayout(20, { swatchSize: 52, gap: 6, padding: 12 })
    expect(layout.columns).toBeGreaterThan(1)
    expect(layout.rows).toBeGreaterThan(1)
    expect(layout.width).toBeGreaterThan(layout.height / 3)
  })
})