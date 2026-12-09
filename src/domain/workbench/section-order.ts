export const WORKBENCH_SECTION_IDS = ['matrix', 'hue', 'palette'] as const

export type WorkbenchSectionId = (typeof WORKBENCH_SECTION_IDS)[number]

export const DEFAULT_WORKBENCH_SECTION_ORDER: WorkbenchSectionId[] = [
  'matrix',
  'palette',
  'hue',
]

export const WORKBENCH_SECTION_STORAGE_KEY = 'miller-workbench-section-order'

export const WORKBENCH_SECTION_LABELS: Record<WorkbenchSectionId, string> = {
  matrix: 'Plane matrix · grill',
  hue: 'Hue circle & harmonies',
  palette: 'Culled palette',
}

export function isWorkbenchSectionId(value: string): value is WorkbenchSectionId {
  return (WORKBENCH_SECTION_IDS as readonly string[]).includes(value)
}

export function parseWorkbenchSectionOrder(
  raw: string | null,
): WorkbenchSectionId[] {
  if (!raw) return [...DEFAULT_WORKBENCH_SECTION_ORDER]
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length !== WORKBENCH_SECTION_IDS.length) {
      return [...DEFAULT_WORKBENCH_SECTION_ORDER]
    }
    if (
      !parsed.every(
        (entry) => typeof entry === 'string' && isWorkbenchSectionId(entry),
      )
    ) {
      return [...DEFAULT_WORKBENCH_SECTION_ORDER]
    }
    if (new Set(parsed).size !== WORKBENCH_SECTION_IDS.length) {
      return [...DEFAULT_WORKBENCH_SECTION_ORDER]
    }
    return parsed as WorkbenchSectionId[]
  } catch {
    return [...DEFAULT_WORKBENCH_SECTION_ORDER]
  }
}

export function readStoredWorkbenchSectionOrder(): WorkbenchSectionId[] {
  if (typeof localStorage === 'undefined') {
    return [...DEFAULT_WORKBENCH_SECTION_ORDER]
  }
  return parseWorkbenchSectionOrder(
    localStorage.getItem(WORKBENCH_SECTION_STORAGE_KEY),
  )
}

export function writeStoredWorkbenchSectionOrder(
  order: readonly WorkbenchSectionId[],
): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(
    WORKBENCH_SECTION_STORAGE_KEY,
    JSON.stringify([...order]),
  )
}

export function defaultWorkbenchSectionOrder(): WorkbenchSectionId[] {
  return [...DEFAULT_WORKBENCH_SECTION_ORDER]
}

export function isDefaultWorkbenchSectionOrder(
  order: readonly WorkbenchSectionId[],
): boolean {
  return order.join() === DEFAULT_WORKBENCH_SECTION_ORDER.join()
}

/** Move `from` to the position of `before` in the stack. */
export function moveWorkbenchSection(
  order: readonly WorkbenchSectionId[],
  from: WorkbenchSectionId,
  before: WorkbenchSectionId,
): WorkbenchSectionId[] {
  if (from === before) return [...order]
  const next = [...order]
  const fromIdx = next.indexOf(from)
  const toIdx = next.indexOf(before)
  if (fromIdx < 0 || toIdx < 0) return [...order]
  next.splice(fromIdx, 1)
  next.splice(toIdx, 0, from)
  return next
}

/** Reorder by indices (for drag-and-drop insertion). */
export function reorderWorkbenchSectionByIndex(
  order: readonly WorkbenchSectionId[],
  fromIndex: number,
  targetIndex: number,
): WorkbenchSectionId[] {
  if (
    fromIndex < 0 ||
    fromIndex >= order.length ||
    targetIndex < 0 ||
    targetIndex >= order.length ||
    fromIndex === targetIndex
  ) {
    return [...order]
  }
  const next = [...order]
  const [moved] = next.splice(fromIndex, 1)
  if (!moved) return [...order]
  next.splice(targetIndex, 0, moved)
  return next
}

export function workbenchInsertIndexForPointer(
  order: readonly WorkbenchSectionId[],
  draggedId: WorkbenchSectionId,
  hoverId: WorkbenchSectionId,
  pointerY: number,
  hoverMidY: number,
): number | null {
  const fromIdx = order.indexOf(draggedId)
  const hoverIdx = order.indexOf(hoverId)
  if (fromIdx < 0 || hoverIdx < 0) return null

  const insertAfter = pointerY >= hoverMidY
  let targetIdx = insertAfter ? hoverIdx + 1 : hoverIdx
  if (fromIdx < targetIdx) targetIdx -= 1
  if (fromIdx === targetIdx) return null
  return targetIdx
}