import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useCountUp(initialSeconds = 0, autoStart = true) {
  const seconds = ref(initialSeconds)
  const timer = ref<ReturnType<typeof setInterval> | null>(null)

  const timeStrUp = computed(() => {
    const h = String(Math.floor(seconds.value / 3600)).padStart(2, '0')
    const m = String(Math.floor((seconds.value % 3600) / 60)).padStart(2, '0')
    const s = String(seconds.value % 60).padStart(2, '0')
    return `${h}:${m}:${s}`
  })

  const startCountUp = () => {
    if (timer.value !== null) return
    timer.value = setInterval(() => {
      seconds.value++
    }, 1000)
  }

  const pauseCountUp = () => {
    if (timer.value !== null) {
      clearInterval(timer.value)
      timer.value = null
    }
  }

  const resetCountUp = () => {
    pauseCountUp()
    seconds.value = initialSeconds
  }

  onMounted(() => {
    if (autoStart) startCountUp()
  })

  onUnmounted(() => {
    pauseCountUp()
  })

  return {
    timeStrUp,
    seconds,
    startCountUp,
    pauseCountUp,
    resetCountUp
  }
}
