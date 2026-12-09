import {
  computed,
  inject,
  onMounted,
  onUnmounted,
  provide,
  reactive,
  ref,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue'
import { useCatalog } from './useCatalog'
import { runCulling } from '../domain/culling/engine'
import type { CullingResult } from '../domain/culling/types'
import {
  clampGrayscaleStackIndex,
  GRAYSCALE_STACK_ON_TOP,
} from '../domain/matrix/layer-order'
import {
  DEFAULT_GRAYSCALE_PLACEMENT,
  DEFAULT_GRILL_TRANSFORM,
} from '../domain/workspace/defaults'
import {
  addHuePlaneToWorkspace,
  addHuePlanesToWorkspace,
  planeDefinitionIdForHue,
} from '../domain/workspace/add-hue-plane'
import {
  applyWorkspaceState,
  createEmptyWorkspace,
  validateWorkspace,
} from '../domain/validation/workspace'
import type {
  ColorCullerWorkspace,
  FixtureCatalog,
  GrillTransform,
  PersistedWorkspace,
  WorkspacePlaneInstance,
} from '../domain/types'
import {
  listSavedWorkspaces,
  loadWorkspaceFromStorage,
  parseWorkspaceJson,
  saveWorkspaceToStorage,
  tryLoadLastWorkspace,
  type WorkspaceIndexEntry,
} from '../services/workspace-storage'

export type KeyboardNudgeTarget = 'grill' | 'plane' | 'grayscale'

const NUDGE_COARSE = 4
const NUDGE_FINE = 1

export interface WorkspaceContext {
  catalog: Readonly<FixtureCatalog>
  workspace: ColorCullerWorkspace
  activeHarmonyId: Ref<string | null>
  inspectedSwatchId: Ref<string | null>
  selectedPlaneInstanceId: Ref<string | null>
  keyboardNudgeTarget: Ref<KeyboardNudgeTarget>
  statusMessage: Ref<string | null>
  showOpenDialog: Ref<boolean>
  showExportDialog: Ref<boolean>
  showAboutDialog: Ref<boolean>
  savedWorkspaces: Ref<WorkspaceIndexEntry[]>
  cullingResult: ComputedRef<CullingResult>
  culledSwatchIds: ComputedRef<ReadonlySet<string>>
  harmonyHighlightHueIds: ComputedRef<ReadonlySet<string>>
  toggleHue: (hueId: string) => void
  setActiveHarmony: (harmonyId: string | null) => void
  inspectSwatch: (swatchId: string | null) => void
  planeDefinitionIdForHue: (hueId: string) => string | undefined
  selectPlaneInstance: (instanceId: string | null) => void
  updatePlaneInstance: (
    instanceId: string,
    patch: Partial<Pick<WorkspacePlaneInstance, 'x' | 'y' | 'orientationDegrees'>>,
  ) => void
  movePlaneInstanceInStack: (instanceId: string, delta: -1 | 1) => void
  setGrillTransform: (patch: Partial<GrillTransform>) => void
  resetGrillTransform: () => void
  setGrayscalePlacement: (
    patch: Partial<{
      grayscaleX: number
      grayscaleY: number
      grayscaleOrientationDegrees: number
      grayscaleOpacity: number
      grayscaleStackIndex: number
      grayscaleVisible: boolean
    }>,
  ) => void
  setGrayscaleStackIndex: (index: number) => void
  setRicherPlaneColors: (enabled: boolean) => void
  excludeSwatch: (swatchId: string) => void
  includeSwatchManually: (swatchId: string) => void
  clearSwatchOverrides: (swatchId: string) => void
  clearAllOverrides: () => void
  saveWorkspace: () => void
  openWorkspace: (id: string) => void
  createNewWorkspace: () => void
  refreshSavedList: () => void
  openOpenDialog: () => void
  closeOpenDialog: () => void
  openExportDialog: () => void
  closeExportDialog: () => void
  openAboutDialog: () => void
  closeAboutDialog: () => void
  setKeyboardTarget: (target: KeyboardNudgeTarget) => void
  importWorkspaceFromFile: (file: File) => Promise<void>
  importWorkspaceFromJson: (json: string) => void
}

const workspaceKey: InjectionKey<WorkspaceContext> = Symbol('miller-workspace')

function replaceWorkspaceState(
  target: ColorCullerWorkspace,
  source: PersistedWorkspace,
): void {
  applyWorkspaceState(target, source)
  const targetRecord = target as unknown as PersistedWorkspace
  for (const key of Object.keys(targetRecord)) {
    if (!(key in source)) {
      delete targetRecord[key]
    }
  }
  Object.assign(targetRecord, source)
}

export function provideWorkspace(): WorkspaceContext {
  const catalog = useCatalog()
  const workspace = reactive(
    createEmptyWorkspace(catalog, 'Untitled workspace'),
  ) as ColorCullerWorkspace

  Object.assign(workspace, DEFAULT_GRAYSCALE_PLACEMENT)

  const activeHarmonyId = ref<string | null>(null)
  const inspectedSwatchId = ref<string | null>(null)
  const selectedPlaneInstanceId = ref<string | null>(null)
  const keyboardNudgeTarget = ref<KeyboardNudgeTarget>('grill')
  const statusMessage = ref<string | null>(null)
  const showOpenDialog = ref(false)
  const showExportDialog = ref(false)
  const showAboutDialog = ref(false)
  const savedWorkspaces = ref<WorkspaceIndexEntry[]>([])

  const cullingResult = computed(() => runCulling(catalog, workspace))

  const culledSwatchIds = computed(
    () => new Set(cullingResult.value.culledSwatches.map((s) => s.swatchId)),
  )

  const harmonyHighlightHueIds = computed(() => {
    if (!activeHarmonyId.value) return new Set<string>()
    const rel = catalog.harmonyRelationships.find(
      (h) => h.id === activeHarmonyId.value,
    )
    return new Set(rel?.hueIds ?? [])
  })

  function touchUpdated(): void {
    workspace.updatedAt = new Date().toISOString()
  }

  function setStatus(message: string | null): void {
    statusMessage.value = message
  }

  function toggleHue(hueId: string): void {
    const planeDefId = planeDefinitionIdForHue(catalog, hueId)
    if (!planeDefId) return

    const hueActive = workspace.activeHueIds.includes(hueId)
    if (hueActive) {
      workspace.activeHueIds = workspace.activeHueIds.filter((id) => id !== hueId)
      const removed = workspace.planeInstances.filter(
        (inst) => inst.planeDefinitionId === planeDefId,
      )
      workspace.planeInstances = workspace.planeInstances.filter(
        (inst) => inst.planeDefinitionId !== planeDefId,
      )
      if (
        selectedPlaneInstanceId.value &&
        removed.some((r) => r.instanceId === selectedPlaneInstanceId.value)
      ) {
        selectedPlaneInstanceId.value = null
      }
      normalizeGrayscaleStackIndex()
      touchUpdated()
      return
    }

    const added = addHuePlaneToWorkspace(catalog, workspace, hueId)
    if (added.changed) {
      if (added.instanceId) selectedPlaneInstanceId.value = added.instanceId
      normalizeGrayscaleStackIndex()
      touchUpdated()
    }
  }

  function normalizeGrayscaleStackIndex(): void {
    const n = workspace.planeInstances.length
    if (workspace.grayscaleStackIndex === GRAYSCALE_STACK_ON_TOP) return
    workspace.grayscaleStackIndex = clampGrayscaleStackIndex(
      workspace.grayscaleStackIndex,
      n,
    )
  }

  function movePlaneInstanceInStack(instanceId: string, delta: -1 | 1): void {
    const list = workspace.planeInstances
    const i = list.findIndex((inst) => inst.instanceId === instanceId)
    if (i < 0) return
    const j = i + delta
    if (j < 0 || j >= list.length) return
    const reordered = list.slice()
    const swap = reordered[j]!
    reordered[j] = reordered[i]!
    reordered[i] = swap
    workspace.planeInstances = reordered
    touchUpdated()
  }

  function setActiveHarmony(harmonyId: string | null): void {
    const wasActive = activeHarmonyId.value === harmonyId
    activeHarmonyId.value = wasActive ? null : harmonyId

    if (wasActive || !harmonyId) return

    const rel = catalog.harmonyRelationships.find((h) => h.id === harmonyId)
    if (!rel) return

    const { changed, lastInstanceId } = addHuePlanesToWorkspace(
      catalog,
      workspace,
      rel.hueIds,
    )
    if (!changed) return

    if (lastInstanceId) selectedPlaneInstanceId.value = lastInstanceId
    normalizeGrayscaleStackIndex()
    touchUpdated()
    setStatus(`Added ${rel.label} to the matrix.`)
  }

  function inspectSwatch(swatchId: string | null): void {
    inspectedSwatchId.value = swatchId
  }

  function selectPlaneInstance(instanceId: string | null): void {
    selectedPlaneInstanceId.value = instanceId
  }

  function updatePlaneInstance(
    instanceId: string,
    patch: Partial<Pick<WorkspacePlaneInstance, 'x' | 'y' | 'orientationDegrees'>>,
  ): void {
    const inst = workspace.planeInstances.find((i) => i.instanceId === instanceId)
    if (!inst) return
    if (patch.x != null) inst.x = patch.x
    if (patch.y != null) inst.y = patch.y
    if (patch.orientationDegrees != null) {
      inst.orientationDegrees = patch.orientationDegrees
    }
    touchUpdated()
  }

  function setGrillTransform(patch: Partial<GrillTransform>): void {
    Object.assign(workspace.grillTransform, patch)
    touchUpdated()
  }

  function resetGrillTransform(): void {
    Object.assign(workspace.grillTransform, DEFAULT_GRILL_TRANSFORM)
    touchUpdated()
  }

  function setGrayscalePlacement(
    patch: Partial<{
      grayscaleX: number
      grayscaleY: number
      grayscaleOrientationDegrees: number
      grayscaleOpacity: number
      grayscaleStackIndex: number
      grayscaleVisible: boolean
    }>,
  ): void {
    Object.assign(workspace, patch)
    if (patch.grayscaleStackIndex != null) {
      workspace.grayscaleStackIndex = clampGrayscaleStackIndex(
        patch.grayscaleStackIndex,
        workspace.planeInstances.length,
      )
    }
    touchUpdated()
  }

  function setGrayscaleStackIndex(index: number): void {
    setGrayscalePlacement({ grayscaleStackIndex: index })
  }

  function setRicherPlaneColors(enabled: boolean): void {
    workspace.richerPlaneColors = enabled
    touchUpdated()
  }

  function excludeSwatch(swatchId: string): void {
    if (!workspace.overrides.excludedSwatchIds.includes(swatchId)) {
      workspace.overrides.excludedSwatchIds.push(swatchId)
    }
    workspace.overrides.includedSwatchIds =
      workspace.overrides.includedSwatchIds.filter((id) => id !== swatchId)
    touchUpdated()
  }

  function includeSwatchManually(swatchId: string): void {
    if (!workspace.overrides.includedSwatchIds.includes(swatchId)) {
      workspace.overrides.includedSwatchIds.push(swatchId)
    }
    workspace.overrides.excludedSwatchIds =
      workspace.overrides.excludedSwatchIds.filter((id) => id !== swatchId)
    touchUpdated()
  }

  function clearSwatchOverrides(swatchId: string): void {
    workspace.overrides.includedSwatchIds =
      workspace.overrides.includedSwatchIds.filter((id) => id !== swatchId)
    workspace.overrides.excludedSwatchIds =
      workspace.overrides.excludedSwatchIds.filter((id) => id !== swatchId)
    touchUpdated()
  }

  function clearAllOverrides(): void {
    workspace.overrides.includedSwatchIds = []
    workspace.overrides.excludedSwatchIds = []
    touchUpdated()
  }

  function refreshSavedList(): void {
    savedWorkspaces.value = listSavedWorkspaces()
  }

  function saveWorkspace(): void {
    const valid = validateWorkspace(workspace, catalog)
    if (!valid.ok) {
      setStatus(`Save failed: ${valid.errors.join('; ')}`)
      return
    }
    const result = saveWorkspaceToStorage(
      workspace as unknown as PersistedWorkspace,
    )
    if (!result.ok) {
      setStatus(result.errors.join('; '))
      return
    }
    refreshSavedList()
    setStatus(`Saved “${workspace.name}”.`)
  }

  function openWorkspace(id: string): void {
    const loaded = loadWorkspaceFromStorage(id, catalog)
    if (!loaded.ok) {
      setStatus(loaded.errors.join('; '))
      return
    }
    replaceWorkspaceState(workspace, loaded.workspace)
    selectedPlaneInstanceId.value =
      workspace.planeInstances[0]?.instanceId ?? null
    closeOpenDialog()
    refreshSavedList()
    setStatus(`Opened “${workspace.name}”.`)
  }

  function createNewWorkspace(): void {
    const name =
      typeof window !== 'undefined'
        ? window.prompt('Workspace name', 'Untitled workspace')
        : 'Untitled workspace'
    if (name == null) return
    const trimmed = name.trim()
    if (!trimmed) {
      setStatus('Name is required.')
      return
    }
    const fresh = createEmptyWorkspace(catalog, trimmed)
    Object.assign(fresh, DEFAULT_GRAYSCALE_PLACEMENT)
    replaceWorkspaceState(workspace, fresh as unknown as PersistedWorkspace)
    selectedPlaneInstanceId.value = null
    inspectedSwatchId.value = null
    setStatus(`New workspace “${trimmed}”.`)
  }

  function openOpenDialog(): void {
    refreshSavedList()
    showOpenDialog.value = true
  }

  function closeOpenDialog(): void {
    showOpenDialog.value = false
  }

  function openExportDialog(): void {
    showExportDialog.value = true
  }

  function closeExportDialog(): void {
    showExportDialog.value = false
  }

  function openAboutDialog(): void {
    showAboutDialog.value = true
  }

  function closeAboutDialog(): void {
    showAboutDialog.value = false
  }

  function setKeyboardTarget(target: KeyboardNudgeTarget): void {
    keyboardNudgeTarget.value = target
  }

  function isEditableFieldTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    return Boolean(
      target.closest(
        'input, textarea, select, [contenteditable="true"], [role="dialog"]',
      ),
    )
  }

  function nudgeArrowKey(event: KeyboardEvent): void {
    const arrows = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] as const
    if (!arrows.includes(event.key as (typeof arrows)[number])) return
    if (isEditableFieldTarget(event.target)) return

    let mode: KeyboardNudgeTarget = keyboardNudgeTarget.value
    if (event.shiftKey) mode = 'plane'
    if (event.altKey) mode = 'grayscale'

    const step = event.ctrlKey || event.metaKey ? NUDGE_FINE : NUDGE_COARSE
    let dx = 0
    let dy = 0
    if (event.key === 'ArrowLeft') dx = -step
    if (event.key === 'ArrowRight') dx = step
    if (event.key === 'ArrowUp') dy = -step
    if (event.key === 'ArrowDown') dy = step

    event.preventDefault()

    if (mode === 'grill') {
      setGrillTransform({
        translateX: workspace.grillTransform.translateX + dx,
        translateY: workspace.grillTransform.translateY + dy,
      })
      return
    }
    if (mode === 'grayscale') {
      setGrayscalePlacement({
        grayscaleX: workspace.grayscaleX + dx,
        grayscaleY: workspace.grayscaleY + dy,
      })
      return
    }
    const instanceId = selectedPlaneInstanceId.value
    if (!instanceId) {
      setStatus('Select a plane to nudge, or focus the matrix for grill.')
      return
    }
    const inst = workspace.planeInstances.find((i) => i.instanceId === instanceId)
    if (!inst) return
    updatePlaneInstance(instanceId, { x: inst.x + dx, y: inst.y + dy })
  }

  function importWorkspaceFromJson(json: string): void {
    const loaded = parseWorkspaceJson(json, catalog)
    if (!loaded.ok) {
      setStatus(loaded.errors.join('; '))
      return
    }
    replaceWorkspaceState(workspace, loaded.workspace)
    selectedPlaneInstanceId.value =
      workspace.planeInstances[0]?.instanceId ?? null
    setStatus(`Imported “${workspace.name}”.`)
  }

  async function importWorkspaceFromFile(file: File): Promise<void> {
    const text = await file.text()
    importWorkspaceFromJson(text)
    closeOpenDialog()
  }

  function onGlobalKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      showOpenDialog.value = false
      showExportDialog.value = false
      showAboutDialog.value = false
    }
    if (event.key === '?' && !event.metaKey && !event.ctrlKey) {
      if (isEditableFieldTarget(event.target)) return
      openAboutDialog()
    }
    nudgeArrowKey(event)
  }

  onMounted(() => {
    window.addEventListener('keydown', onGlobalKeydown)
    refreshSavedList()
    const last = tryLoadLastWorkspace(catalog)
    if (last?.ok) {
      replaceWorkspaceState(workspace, last.workspace)
      selectedPlaneInstanceId.value =
        workspace.planeInstances[0]?.instanceId ?? null
      setStatus(`Restored “${workspace.name}”.`)
    }
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', onGlobalKeydown)
  })

  const ctx: WorkspaceContext = {
    catalog,
    workspace,
    activeHarmonyId,
    inspectedSwatchId,
    selectedPlaneInstanceId,
    keyboardNudgeTarget,
    statusMessage,
    showOpenDialog,
    showExportDialog,
    showAboutDialog,
    savedWorkspaces,
    cullingResult,
    culledSwatchIds,
    harmonyHighlightHueIds,
    toggleHue,
    setActiveHarmony,
    inspectSwatch,
    planeDefinitionIdForHue: (hueId) => planeDefinitionIdForHue(catalog, hueId),
    selectPlaneInstance,
    updatePlaneInstance,
    movePlaneInstanceInStack,
    setGrillTransform,
    resetGrillTransform,
    setGrayscalePlacement,
    setGrayscaleStackIndex,
    setRicherPlaneColors,
    excludeSwatch,
    includeSwatchManually,
    clearSwatchOverrides,
    clearAllOverrides,
    saveWorkspace,
    openWorkspace,
    createNewWorkspace,
    refreshSavedList,
    openOpenDialog,
    closeOpenDialog,
    openExportDialog,
    closeExportDialog,
    openAboutDialog,
    closeAboutDialog,
    setKeyboardTarget,
    importWorkspaceFromFile,
    importWorkspaceFromJson,
  }

  provide(workspaceKey, ctx)
  return ctx
}

export function useWorkspace(): WorkspaceContext {
  const ctx = inject(workspaceKey)
  if (!ctx) {
    throw new Error('useWorkspace() requires provideWorkspace() in an ancestor')
  }
  return ctx
}