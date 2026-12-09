import type { ColorCullerWorkspace, FixtureCatalog } from '../types'

export interface AddHuePlaneResult {
  changed: boolean
  instanceId: string | null
}

export function planeDefinitionIdForHue(
  catalog: Readonly<FixtureCatalog>,
  hueId: string,
): string | undefined {
  return catalog.planeDefinitions.find((p) => p.hueId === hueId)?.id
}

/** Add a hue plane if missing; sync `activeHueIds`. Never removes. */
export function addHuePlaneToWorkspace(
  catalog: Readonly<FixtureCatalog>,
  workspace: ColorCullerWorkspace,
  hueId: string,
): AddHuePlaneResult {
  const planeDefId = planeDefinitionIdForHue(catalog, hueId)
  if (!planeDefId) {
    return { changed: false, instanceId: null }
  }

  const hasInstance = workspace.planeInstances.some(
    (inst) => inst.planeDefinitionId === planeDefId,
  )
  const inActiveList = workspace.activeHueIds.includes(hueId)

  if (hasInstance && inActiveList) {
    return { changed: false, instanceId: null }
  }

  if (hasInstance && !inActiveList) {
    workspace.activeHueIds = [...workspace.activeHueIds, hueId]
    return { changed: true, instanceId: null }
  }

  workspace.activeHueIds = [...workspace.activeHueIds, hueId]
  const instanceId = crypto.randomUUID()
  workspace.planeInstances.push({
    instanceId,
    planeDefinitionId: planeDefId,
    x: 36,
    y: 36 + workspace.planeInstances.length * 12,
    orientationDegrees: 0,
  })
  return { changed: true, instanceId }
}

export function addHuePlanesToWorkspace(
  catalog: Readonly<FixtureCatalog>,
  workspace: ColorCullerWorkspace,
  hueIds: readonly string[],
): { changed: boolean; lastInstanceId: string | null } {
  let changed = false
  let lastInstanceId: string | null = null
  for (const hueId of hueIds) {
    const result = addHuePlaneToWorkspace(catalog, workspace, hueId)
    if (result.changed) changed = true
    if (result.instanceId) lastInstanceId = result.instanceId
  }
  return { changed, lastInstanceId }
}