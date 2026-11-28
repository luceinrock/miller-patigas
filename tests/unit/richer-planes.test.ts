import { describe, expect, it } from 'vitest'
import {
  placeholderHexFromHue,
  richerPlaceholderHexFromHue,
} from '../../src/domain/color/placeholder'
import { hexToHsl } from '../../src/domain/color/format'
import { getFixtureCatalog } from '../../src/data/catalog'
import { effectivePlaneSwatchHex } from '../../src/domain/plane/display-hex'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'

describe('richer planes', () => {
  it('produces a wider lightness spread than default placeholders', () => {
    const base = 76
    const lightnessSpread = (hexes: string[]) => {
      const lights = hexes
        .map((h) => hexToHsl(h)?.l)
        .filter((l): l is number => l != null)
      return Math.max(...lights) - Math.min(...lights)
    }
    const defaultSpread = lightnessSpread(
      Array.from({ length: 15 }, (_, i) => placeholderHexFromHue(base, i + 1)),
    )
    const richSpread = lightnessSpread(
      Array.from({ length: 15 }, (_, i) =>
        richerPlaceholderHexFromHue(base, i + 1, 5),
      ),
    )
    expect(richSpread).toBeGreaterThan(defaultSpread)
  })

  it('switches plane swatch hex when workspace flag is on', () => {
    const catalog = getFixtureCatalog()
    const ws = createEmptyWorkspace(catalog, 'rich')
    const plane = catalog.planeDefinitions.find((p) => p.hueId === 'hue-yellow')!
    const sw = plane.swatches[0]!
    const plain = effectivePlaneSwatchHex(catalog, ws, plane.id, sw)
    ws.richerPlaneColors = true
    const rich = effectivePlaneSwatchHex(catalog, ws, plane.id, sw)
    expect(rich).not.toBe(plain)
    expect(rich).not.toBe(sw.hex)
  })
})