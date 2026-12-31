import type { ActionCardItem, ChatMessage, ChatSessionSummary, HomeViewState } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useRoleStore } from './role'

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

export const useChatStore = defineStore('chat', () => {
  const roleStore = useRoleStore()
  const viewState = ref<HomeViewState>('today')
  const sessionId = ref<string>('sess_default')
  const streaming = ref<boolean>(false)

  const messages = ref<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      content: '你好，我是小运。按住下方语音条直接说话，我可以帮你查运单、预检签收照或准备今日待办。',
      createdAt: Date.now(),
    },
  ])

  const sessions = ref<ChatSessionSummary[]>([
    {
      id: 'sess_default',
      title: '今日待办与运单查询',
      role: 'driver',
      updatedAt: Date.now(),
      preview: '按住下方语音条直接说话...',
    },
    {
      id: 'sess_prev_1',
      title: '核减协议扣款咨询',
      role: 'driver',
      updatedAt: Date.now() - 3_600_000,
      preview: '运单 YD2026122905 核减明细说明',
    },
  ])

  const latestMessage = computed<ChatMessage | null>(() => {
    if (messages.value.length === 0)
      return null
    return messages.value[messages.value.length - 1]
  })

  function setViewState(next: HomeViewState) {
    viewState.value = next
  }

  function addUserMessage(content: string, voice?: { tempFilePath: string, durationMs: number }): ChatMessage {
    const msg: ChatMessage = {
      id: createId('u'),
      sender: 'user',
      content,
      createdAt: Date.now(),
      voiceTempFilePath: voice?.tempFilePath,
      voiceDurationMs: voice?.durationMs,
    }
    messages.value.push(msg)
    return msg
  }

  function createAssistantPlaceholder(): ChatMessage {
    const msg: ChatMessage = {
      id: createId('a'),
      sender: 'assistant',
      content: '',
      createdAt: Date.now(),
      streaming: true,
    }
    messages.value.push(msg)
    return msg
  }

  function appendAssistantDelta(messageId: string, delta: string) {
    const target = messages.value.find(m => m.id === messageId)
    if (target)
      target.content += delta
  }

  function attachInlineCard(messageId: string, card: ActionCardItem) {
    const target = messages.value.find(m => m.id === messageId)
    if (target)
      target.inlineCard = card
  }

  function finishAssistantMessage(messageId: string, fallbackContent?: string) {
    const target = messages.value.find(m => m.id === messageId)
    if (target) {
      target.streaming = false
      if (!target.content && fallbackContent)
        target.content = fallbackContent
    }
    streaming.value = false
  }

  function startNewSession() {
    const id = createId('sess')
    sessionId.value = id
    messages.value = [
      {
        id: createId('a'),
        sender: 'assistant',
        content: '已开启新对话。直接按住语音条告诉我你要办的事。',
        createdAt: Date.now(),
      },
    ]
    sessions.value.unshift({
      id,
      title: '新对话',
      role: roleStore.currentRole,
      updatedAt: Date.now(),
      preview: '已开启新对话',
    })
    viewState.value = 'today'
  }

  function selectSession(id: string) {
    sessionId.value = id
    viewState.value = 'chat'
  }

  return {
    viewState,
    sessionId,
    streaming,
    messages,
    sessions,
    latestMessage,
    setViewState,
    addUserMessage,
    createAssistantPlaceholder,
    appendAssistantDelta,
    attachInlineCard,
    finishAssistantMessage,
    startNewSession,
    selectSession,
  }
})
