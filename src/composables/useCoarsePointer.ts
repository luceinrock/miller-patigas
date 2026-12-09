import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export function useCoarsePointer(): { coarse: Ref<boolean> } {
  const coarse = ref(false)
  let mq: MediaQueryList | null = null

  function sync(): void {
    coarse.value = mq?.matches ?? false
  }

  onMounted(() => {
    mq = window.matchMedia('(pointer: coarse)')
    sync()
    mq.addEventListener('change', sync)
  })

  onUnmounted(() => {
    mq?.removeEventListener('change', sync)
  })

  return { coarse }
}