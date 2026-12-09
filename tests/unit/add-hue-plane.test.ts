import { describe, expect, it } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'

const catalog = getFixtureCatalog()
import { addHuePlanesToWorkspace } from '../../src/domain/workspace/add-hue-plane'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'

describe('addHuePlanesToWorkspace', () => {
  it('adds each hue in a harmony as plane instances', () => {
    const ws = createEmptyWorkspace(catalog, 'harmony')
    const rel = catalog.harmonyRelationships[0]!
    expect(rel.hueIds.length).toBeGreaterThan(1)

    const { changed } = addHuePlanesToWorkspace(catalog, ws, rel.hueIds)

    expect(changed).toBe(true)
    expect(ws.activeHueIds).toEqual(expect.arrayContaining([...rel.hueIds]))
    expect(ws.planeInstances.length).toBe(rel.hueIds.length)

    const again = addHuePlanesToWorkspace(catalog, ws, rel.hueIds)
    expect(again.changed).toBe(false)
    expect(ws.planeInstances.length).toBe(rel.hueIds.length)
  })
})