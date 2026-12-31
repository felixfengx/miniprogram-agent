import type { ActiveFlow } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useCardsStore } from './cards'

/**
 * 同一时间只允许一个进行中的办事流程。
 * 发消息时面板收成底部输入框上方的进度条（sheetVisible = false），
 * 进度条保留，用户可随时点回面板，或在确认后暂停流程。
 */
export const useFlowStore = defineStore('flow', () => {
  const activeFlow = ref<ActiveFlow | null>(null)
  const sheetVisible = ref<boolean>(false)
  const cardsStore = useCardsStore()

  const hasActiveFlow = computed(() => activeFlow.value !== null)
  const showProgressBar = computed(() => activeFlow.value !== null && !sheetVisible.value)

  function startFlow(flow: Omit<ActiveFlow, 'status'>) {
    activeFlow.value = {
      ...flow,
      status: 'running',
    }
    sheetVisible.value = true
  }

  function openSheet() {
    if (!activeFlow.value)
      return
    if (activeFlow.value.status === 'paused') {
      activeFlow.value.status = 'running'
      if (activeFlow.value.cardId) {
        cardsStore.updateCardStatus(activeFlow.value.cardId, 'pending', '继续办理中')
      }
    }
    sheetVisible.value = true
  }

  function collapseToBar() {
    sheetVisible.value = false
  }

  function pauseFlow() {
    if (!activeFlow.value)
      return
    activeFlow.value.status = 'paused'
    sheetVisible.value = false
    if (activeFlow.value.cardId) {
      cardsStore.updateCardStatus(activeFlow.value.cardId, 'paused', '已暂停')
    }
  }

  function advanceStep() {
    if (!activeFlow.value)
      return
    if (activeFlow.value.step < activeFlow.value.total) {
      activeFlow.value.step += 1
    }
  }

  function finishFlow() {
    if (activeFlow.value?.cardId) {
      cardsStore.updateCardStatus(activeFlow.value.cardId, 'submitted', '已提交')
    }
    activeFlow.value = null
    sheetVisible.value = false
  }

  function clearFlow() {
    activeFlow.value = null
    sheetVisible.value = false
  }

  return {
    activeFlow,
    sheetVisible,
    hasActiveFlow,
    showProgressBar,
    startFlow,
    openSheet,
    collapseToBar,
    pauseFlow,
    advanceStep,
    finishFlow,
    clearFlow,
  }
})
