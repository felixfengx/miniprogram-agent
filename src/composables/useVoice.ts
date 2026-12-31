import { onUnmounted, ref } from 'vue'

export interface VoiceRecordResult {
  tempFilePath: string
  durationMs: number
}

export function useVoice(onComplete: (result: VoiceRecordResult) => void) {
  const isRecording = ref(false)
  const isCancelling = ref(false)
  let startY = 0
  let shouldCancel = false
  let recorder: UniApp.RecorderManager | null = null

  function ensureRecorder(): UniApp.RecorderManager | null {
    if (recorder)
      return recorder
    if (typeof uni.getRecorderManager !== 'function')
      return null
    recorder = uni.getRecorderManager()
    recorder.onStop((res) => {
      isRecording.value = false
      isCancelling.value = false
      if (shouldCancel) {
        shouldCancel = false
        return
      }
      if (res.tempFilePath) {
        onComplete({
          tempFilePath: res.tempFilePath,
          durationMs: res.duration || 1000,
        })
      }
    })
    recorder.onError(() => {
      isRecording.value = false
      isCancelling.value = false
      shouldCancel = false
      uni.showToast({ title: '录音启动失败，请检查麦克风权限', icon: 'none' })
    })
    return recorder
  }

  function handleTouchStart(clientY: number) {
    startY = clientY
    shouldCancel = false
    isCancelling.value = false
    isRecording.value = true
    const mgr = ensureRecorder()
    if (mgr) {
      mgr.start({
        duration: 60_000,
        format: 'mp3',
      })
    }
  }

  function handleTouchMove(clientY: number) {
    if (!isRecording.value)
      return
    const deltaY = startY - clientY
    isCancelling.value = deltaY > 60
    shouldCancel = isCancelling.value
  }

  function handleTouchEnd() {
    if (!isRecording.value)
      return
    if (recorder) {
      recorder.stop()
    }
    else {
      isRecording.value = false
      isCancelling.value = false
    }
  }

  function handleTouchCancel() {
    shouldCancel = true
    handleTouchEnd()
  }

  onUnmounted(() => {
    if (isRecording.value && recorder) {
      shouldCancel = true
      recorder.stop()
    }
  })

  return {
    isRecording,
    isCancelling,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  }
}
