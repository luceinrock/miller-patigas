import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getFixtureCatalog } from '../../src/data/catalog'
import { createEmptyWorkspace } from '../../src/domain/validation/workspace'
import {
  loadWorkspaceFromStorage,
  normalizeImportRecord,
  parseWorkspaceJson,
  saveWorkspaceToStorage,
  STORAGE_PREFIX,
} from '../../src/services/workspace-storage'

class MemoryStorage implements Storage {
  private data = new Map<string, string>()
  get length(): number {
    return this.data.size
  }
  clear(): void {
    this.data.clear()
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null
  }
  removeItem(key: string): void {
    this.data.delete(key)
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value)
  }
}

describe('workspace storage', () => {
  const catalog = getFixtureCatalog()

  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage())
  })

  it('round-trips a workspace through localStorage', () => {
    const ws = createEmptyWorkspace(catalog, 'Round trip')
    ws.activeHueIds = ['hue-red']
    ws.planeInstances.push({
      instanceId: 'i1',
      planeDefinitionId: 'plane-hue-red',
      x: 40,
      y: 40,
      orientationDegrees: 0,
    })
    ws.grillTransform.translateX = 5;

    (ws as Record<string, unknown>).experimentalFutureField = {
      note: 'preserved',
    }

    const save = saveWorkspaceToStorage(
      ws as typeof ws & Record<string, unknown>,
    )
    expect(save.ok).toBe(true)

    const loaded = loadWorkspaceFromStorage(ws.id, catalog)
    expect(loaded.ok).toBe(true)
    if (loaded.ok) {
      expect(loaded.workspace.name).toBe('Round trip')
      expect(loaded.workspace.planeInstances[0]?.x).toBe(40)
      expect(
        (loaded.workspace as Record<string, unknown>).experimentalFutureField,
      ).toEqual({ note: 'preserved' })
    }
  })

  it('rejects malformed JSON', () => {
    const result = parseWorkspaceJson('{', catalog)
    expect(result.ok).toBe(false)
  })

  it('rejects unknown plane definition', () => {
    const ws = createEmptyWorkspace(catalog, 'Bad')
    ws.planeInstances.push({
      instanceId: 'x',
      planeDefinitionId: 'plane-missing',
      x: 0,
      y: 0,
      orientationDegrees: 0,
    })
    const json = JSON.stringify(ws)
    const result = parseWorkspaceJson(json, catalog)
    expect(result.ok).toBe(false)
  })

  it('rejects unsupported schema version', () => {
    const ws = createEmptyWorkspace(catalog, 'Future')
    const json = JSON.stringify({ ...ws, schemaVersion: 99 })
    const result = parseWorkspaceJson(json, catalog)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors[0]).toContain('schemaVersion')
    }
  })

  it('unwraps export bundle JSON', () => {
    const ws = createEmptyWorkspace(catalog, 'Bundle')
    const wrapped = { exportedAt: 'now', workspace: ws, palette: [] }
    const normalized = normalizeImportRecord(wrapped)
    expect(normalized).toEqual(ws)
    const parsed = parseWorkspaceJson(JSON.stringify(wrapped), catalog)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) expect(parsed.workspace.name).toBe('Bundle')
  })

  it('uses prefixed storage keys', () => {
    const ws = createEmptyWorkspace(catalog, 'Keys')
    saveWorkspaceToStorage(ws as typeof ws & Record<string, unknown>)
    expect(localStorage.getItem(`${STORAGE_PREFIX}workspace:${ws.id}`)).toBeTruthy()
  })
})