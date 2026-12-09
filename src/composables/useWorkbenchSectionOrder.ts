import { computed, onMounted, onUnmounted, ref, type ComputedRef, type Ref } from 'vue'
import {
  defaultWorkbenchSectionOrder,
  isDefaultWorkbenchSectionOrder,
  readStoredWorkbenchSectionOrder,
  reorderWorkbenchSectionByIndex,
  workbenchInsertIndexForPointer,
  writeStoredWorkbenchSectionOrder,
  type WorkbenchSectionId,
} from '../domain/workbench/section-order'

import { MOBILE_WORKBENCH_MQ } from './useMobileWorkbench'

export function useWorkbenchSectionOrder(): {
  mobileStack: Ref<boolean>
  sectionOrder: Ref<WorkbenchSectionId[]>
  draggingSection: Ref<WorkbenchSectionId | null>
  sectionStyle: (id: WorkbenchSectionId) => { order: number } | Record<string, never>
  isLastInMobileStack: (id: WorkbenchSectionId) => boolean
  onSectionPointerMove: (id: WorkbenchSectionId, event: PointerEvent) => void
  startSectionDrag: (id: WorkbenchSectionId, event: PointerEvent) => void
  endSectionDrag: (event: PointerEvent) => void
  sectionOrderIsDefault: ComputedRef<boolean>
  resetSectionOrder: () => void
} {
  const mobileStack = ref(false)
  const sectionOrder = ref<WorkbenchSectionId[]>(
    readStoredWorkbenchSectionOrder(),
  )
  const draggingSection = ref<WorkbenchSectionId | null>(null)
  const sectionOrderIsDefault = computed(() =>
    isDefaultWorkbenchSectionOrder(sectionOrder.value),
  )
  let mq: MediaQueryList | null = null

  function resetSectionOrder(): void {
    sectionOrder.value = defaultWorkbenchSectionOrder()
    writeStoredWorkbenchSectionOrder(sectionOrder.value)
    draggingSection.value = null
  }

  function syncMobile(): void {
    mobileStack.value = mq?.matches ?? false
  }

  function persistOrder(): void {
    writeStoredWorkbenchSectionOrder(sectionOrder.value)
  }

  function sectionStyle(
    id: WorkbenchSectionId,
  ): { order: number } | Record<string, never> {
    if (!mobileStack.value) return {}
    return { order: sectionOrder.value.indexOf(id) }
  }

  function isLastInMobileStack(id: WorkbenchSectionId): boolean {
    if (!mobileStack.value) return false
    const last = sectionOrder.value[sectionOrder.value.length - 1]
    return last === id
  }

  function clearSectionDrag(event?: PointerEvent): void {
    draggingSection.value = null
    if (event?.currentTarget instanceof HTMLElement) {
      const el = event.currentTarget
      if (el.hasPointerCapture(event.pointerId)) {
        el.releasePointerCapture(event.pointerId)
      }
    }
  }

  function onSectionPointerMove(
    id: WorkbenchSectionId,
    event: PointerEvent,
  ): void {
    const from = draggingSection.value
    if (!from || !mobileStack.value) return
    if (!(event.currentTarget instanceof HTMLElement)) return
    const rect = event.currentTarget.getBoundingClientRect()
    const targetIdx = workbenchInsertIndexForPointer(
      sectionOrder.value,
      from,
      id,
      event.clientY,
      rect.top + rect.height / 2,
    )
    if (targetIdx == null) return
    const fromIdx = sectionOrder.value.indexOf(from)
    const next = reorderWorkbenchSectionByIndex(
      sectionOrder.value,
      fromIdx,
      targetIdx,
    )
    if (next.join() === sectionOrder.value.join()) return
    sectionOrder.value = next
    persistOrder()
  }

  function endSectionDrag(event: PointerEvent): void {
    clearSectionDrag(event)
  }

  function startSectionDrag(id: WorkbenchSectionId, event: PointerEvent): void {
    if (!mobileStack.value) return
    event.preventDefault()
    draggingSection.value = id
    const target = event.currentTarget
    if (target instanceof HTMLElement) {
      target.setPointerCapture(event.pointerId)
    }
    window.addEventListener(
      'pointerup',
      () => {
        draggingSection.value = null
      },
      { once: true },
    )
  }

  onMounted(() => {
    mq = window.matchMedia(MOBILE_WORKBENCH_MQ)
    syncMobile()
    mq.addEventListener('change', syncMobile)
  })

  onUnmounted(() => {
    mq?.removeEventListener('change', syncMobile)
  })

  return {
    mobileStack,
    sectionOrder,
    draggingSection,
    sectionStyle,
    isLastInMobileStack,
    onSectionPointerMove,
    startSectionDrag,
    endSectionDrag,
    sectionOrderIsDefault,
    resetSectionOrder,
  }
}