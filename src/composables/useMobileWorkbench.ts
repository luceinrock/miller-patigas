import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export const MOBILE_WORKBENCH_MQ = '(max-width: 900px)'

export function useMobileWorkbench(): { mobile: Ref<boolean> } {
  const mobile = ref(false)
  let mq: MediaQueryList | null = null

  function sync(): void {
    mobile.value = mq?.matches ?? false
  }

  onMounted(() => {
    mq = window.matchMedia(MOBILE_WORKBENCH_MQ)
    sync()
    mq.addEventListener('change', sync)
  })

  onUnmounted(() => {
    mq?.removeEventListener('change', sync)
  })

  return { mobile }
}