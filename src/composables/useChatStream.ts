import type { StreamChatController } from '@/agent/stream'
import { computed, onUnmounted } from 'vue'
import { streamChat } from '@/agent/stream'
import { executeUiAction } from '@/agent/ui-action'
import { useCardsStore, useChatStore, useFlowStore, useRoleStore, useUserStore } from '@/store'

export function useChatStream() {
  const chatStore = useChatStore()
  const roleStore = useRoleStore()
  const userStore = useUserStore()
  const flowStore = useFlowStore()
  const cardsStore = useCardsStore()

  let activeController: StreamChatController | null = null

  const isStreaming = computed(() => chatStore.streaming)

  function abort() {
    if (activeController) {
      activeController.abort()
      activeController = null
    }
    chatStore.streaming = false
  }

  function sendText(text: string) {
    const trimmed = text.trim()
    if (!trimmed)
      return

    // 若当前有展开的办事面板，自动收起为输入框上方的进度条
    if (flowStore.sheetVisible) {
      flowStore.collapseToBar()
    }

    chatStore.setViewState('chat')
    chatStore.addUserMessage(trimmed)

    abort()
    const assistantMsg = chatStore.createAssistantPlaceholder()
    chatStore.streaming = true

    activeController = streamChat({
      token: userStore.token,
      body: {
        sessionId: chatStore.sessionId,
        role: roleStore.currentRole,
        message: trimmed,
        activeFlow: flowStore.activeFlow,
      },
      onTextDelta(evt) {
        chatStore.appendAssistantDelta(assistantMsg.id, evt.delta)
      },
      onActionCard(evt) {
        cardsStore.upsertCard(evt.card)
        chatStore.attachInlineCard(assistantMsg.id, evt.card)
      },
      onUiAction(evt) {
        executeUiAction(evt.payload).catch(() => {
          uni.showToast({ title: '页面跳转失败', icon: 'none' })
        })
      },
      onDone() {
        activeController = null
        chatStore.finishAssistantMessage(assistantMsg.id)
      },
      onError(err) {
        activeController = null
        chatStore.finishAssistantMessage(
          assistantMsg.id,
          `暂未连接后端服务（${err.message}）。当前为骨架预览模式。`,
        )
      },
    })
  }

  function sendVoice(payload: { tempFilePath: string, durationMs: number }) {
    if (flowStore.sheetVisible) {
      flowStore.collapseToBar()
    }
    chatStore.setViewState('chat')
    const sec = Math.max(1, Math.round(payload.durationMs / 1000))
    chatStore.addUserMessage(`[语音 ${sec}″（待接入识别）]`, payload)
  }

  onUnmounted(() => {
    abort()
  })

  return {
    isStreaming,
    sendText,
    sendVoice,
    abort,
  }
}
