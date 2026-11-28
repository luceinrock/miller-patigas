import {
  DEFAULT_GRAYSCALE_PLACEMENT,
  WORKSPACE_SCHEMA_VERSION,
} from '../domain/workspace/defaults'
import type { ColorCullerWorkspace, FixtureCatalog } from '../domain/types'
import { validateWorkspace } from '../domain/validation/workspace'

export const STORAGE_PREFIX = 'miller-culler:' as const
const INDEX_KEY = `${STORAGE_PREFIX}workspace-index`
const LAST_KEY = `${STORAGE_PREFIX}last-workspace-id`

export interface WorkspaceIndexEntry {
  id: string
  name: string
  updatedAt: string
}

export interface StoredWorkspacePayload {
  workspace: ColorCullerWorkspace & Record<string, unknown>
}

export type ParseWorkspaceResult =
  | { ok: true; workspace: ColorCullerWorkspace & Record<string, unknown> }
  | { ok: false; errors: string[] }

const KNOWN_WORKSPACE_KEYS: Record<string, true> = {
  schemaVersion: true,
  id: true,
  name: true,
  activeHueIds: true,
  planeInstances: true,
  grillId: true,
  grillTransform: true,
  grayscaleDefinitionId: true,
  grayscaleX: true,
  grayscaleY: true,
  grayscaleOrientationDegrees: true,
  grayscaleOpacity: true,
  grayscaleStackIndex: true,
  grayscaleVisible: true,
  richerPlaneColors: true,
  overrides: true,
  createdAt: true,
  updatedAt: true,
}

/** Accepts a bare workspace or an export bundle `{ workspace, ... }`. */
export function normalizeImportRecord(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw
  const record = raw as Record<string, unknown>
  if (record.workspace && typeof record.workspace === 'object') {
    return record.workspace
  }
  return record
}

export function parseWorkspaceRecord(
  raw: unknown,
  catalog: FixtureCatalog,
): ParseWorkspaceResult {
  const record = normalizeImportRecord(raw)
  if (!record || typeof record !== 'object') {
    return { ok: false, errors: ['Workspace must be a JSON object'] }
  }

  const obj = record as Record<string, unknown>
  if (
    typeof obj.schemaVersion !== 'number' ||
    obj.schemaVersion > WORKSPACE_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      errors: [
        `Unsupported schemaVersion ${String(obj.schemaVersion)}; supported ≤ ${WORKSPACE_SCHEMA_VERSION}`,
      ],
    }
  }

  const workspace = {} as ColorCullerWorkspace & Record<string, unknown>
  const extra: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (KNOWN_WORKSPACE_KEYS[key]) {
      workspace[key] = value
    } else {
      extra[key] = value
    }
  }
  Object.assign(workspace, extra)

  if (typeof workspace.grayscaleOpacity !== 'number') {
    workspace.grayscaleOpacity = DEFAULT_GRAYSCALE_PLACEMENT.grayscaleOpacity
  }
  if (typeof workspace.grayscaleStackIndex !== 'number') {
    workspace.grayscaleStackIndex = DEFAULT_GRAYSCALE_PLACEMENT.grayscaleStackIndex
  }
  if (typeof workspace.richerPlaneColors !== 'boolean') {
    workspace.richerPlaneColors = DEFAULT_GRAYSCALE_PLACEMENT.richerPlaneColors
  }

  const validation = validateWorkspace(workspace, catalog)
  if (!validation.ok) {
    return { ok: false, errors: validation.errors }
  }
  return { ok: true, workspace }
}

function workspaceStorageKey(id: string): string {
  return `${STORAGE_PREFIX}workspace:${id}`
}

function readIndex(): WorkspaceIndexEntry[] {
  if (typeof localStorage === 'undefined') return []
  const raw = localStorage.getItem(INDEX_KEY)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isIndexEntry)
  } catch {
    return []
  }
}

function isIndexEntry(value: unknown): value is WorkspaceIndexEntry {
  if (!value || typeof value !== 'object') return false
  const v = value as WorkspaceIndexEntry
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.updatedAt === 'string'
  )
}

function writeIndex(entries: WorkspaceIndexEntry[]): void {
  localStorage.setItem(INDEX_KEY, JSON.stringify(entries))
}

export function listSavedWorkspaces(): WorkspaceIndexEntry[] {
  return readIndex().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function getLastWorkspaceId(): string | null {
  if (typeof localStorage === 'undefined') return null
  return localStorage.getItem(LAST_KEY)
}

export function setLastWorkspaceId(id: string): void {
  localStorage.setItem(LAST_KEY, id)
}

export function parseWorkspaceJson(
  json: string,
  catalog: FixtureCatalog,
): ParseWorkspaceResult {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return { ok: false, errors: ['Invalid JSON'] }
  }
  return parseWorkspaceRecord(raw, catalog)
}

export function saveWorkspaceToStorage(
  workspace: ColorCullerWorkspace & Record<string, unknown>,
): { ok: true } | { ok: false; errors: string[] } {
  if (typeof localStorage === 'undefined') {
    return { ok: false, errors: ['localStorage is not available'] }
  }
  const payload = {
    ...workspace,
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  }
  const json = JSON.stringify(payload)
  localStorage.setItem(workspaceStorageKey(workspace.id), json)
  const index = readIndex().filter((e) => e.id !== workspace.id)
  index.push({
    id: workspace.id,
    name: workspace.name,
    updatedAt: payload.updatedAt,
  })
  writeIndex(index)
  setLastWorkspaceId(workspace.id)
  return { ok: true }
}

export function loadWorkspaceFromStorage(
  id: string,
  catalog: FixtureCatalog,
): ParseWorkspaceResult {
  if (typeof localStorage === 'undefined') {
    return { ok: false, errors: ['localStorage is not available'] }
  }
  const json = localStorage.getItem(workspaceStorageKey(id))
  if (!json) {
    return { ok: false, errors: [`Workspace ${id} not found`] }
  }
  const parsed = parseWorkspaceJson(json, catalog)
  if (parsed.ok) setLastWorkspaceId(id)
  return parsed
}

export function deleteWorkspaceFromStorage(id: string): void {
  localStorage.removeItem(workspaceStorageKey(id))
  writeIndex(readIndex().filter((e) => e.id !== id))
  if (getLastWorkspaceId() === id) localStorage.removeItem(LAST_KEY)
}

export function tryLoadLastWorkspace(
  catalog: FixtureCatalog,
): ParseWorkspaceResult | null {
  const id = getLastWorkspaceId()
  if (!id) return null
  return loadWorkspaceFromStorage(id, catalog)
}