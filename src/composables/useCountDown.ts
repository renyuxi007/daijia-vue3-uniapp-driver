import { computed, onMounted, onUnmounted, ref } from 'vue'

export function useCountDown(initialSeconds = 60, autoStart = false) {
  const seconds = ref(initialSeconds)
  const timer = ref<ReturnType<typeof setInterval> | null>(null)

  // 提供倒计时完成的回调
  const onFinish = ref<null | (() => void)>(null)
  const setCountDownOnFinish = (cb: () => void) => {
    onFinish.value = cb
  }

  // 00:00:00 格式
  const timeStrDown = computed(() => {
    const h = String(Math.floor(seconds.value / 3600)).padStart(2, '0')
    const m = String(Math.floor((seconds.value % 3600) / 60)).padStart(2, '0')
    const s = String(seconds.value % 60).padStart(2, '0')
    return `${h}:${m}:${s}`
  })
  // 00 格式
  const timeStrDownShort = computed(() => {
    const s = String(seconds.value).padStart(2, '0')
    return s
  })

  const startCountDown = () => {
    if (timer.value !== null) return
    timer.value = setInterval(() => {
      if (seconds.value > 0) {
        seconds.value--
      } else {
        pauseCountDown()
        // ⬇⬇⬇ 倒计时完成触发事件
        onFinish.value && onFinish.value()
      }
    }, 1000)
  }

  const pauseCountDown = () => {
    if (timer.value !== null) {
      clearInterval(timer.value)
      timer.value = null
    }
  }

  const resetCountDown = () => {
    pauseCountDown()
    seconds.value = initialSeconds
  }

  const setCountDownSeconds = (newSeconds: number) => {
    pauseCountDown()
    seconds.value = newSeconds
  }

  onMounted(() => {
    if (autoStart) startCountDown()
  })

  onUnmounted(() => {
    pauseCountDown()
  })

  return {
    timeStrDown,
    startCountDown,
    pauseCountDown,
    resetCountDown,
    setCountDownSeconds,
    timeStrDownShort,
    // 新增
    setCountDownOnFinish,
  }
}
