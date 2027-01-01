<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import { nextTick, onUnmounted, ref, watch } from 'vue'
import TodayChecklist from '@/components/cards/TodayChecklist.vue'
import MessageBubble from '@/components/chat/MessageBubble.vue'
import { useChatStore, useRoleStore } from '@/store'

const emit = defineEmits<{
  cardAction: [card: ActionCardItem]
}>()

const chatStore = useChatStore()
const roleStore = useRoleStore()
const scrollTarget = ref('')
let timer: ReturnType<typeof setTimeout> | null = null
let bottomIndex = 0

function scrollTo(position: 'top' | 'bottom') {
  if (timer !== null)
    clearTimeout(timer)
  nextTick(() => {
    timer = setTimeout(() => {
      timer = null
      if (position === 'top') {
        scrollTarget.value = scrollTarget.value === 'home-stream-top' ? 'home-stream-top-alt' : 'home-stream-top'
      }
      else {
        bottomIndex = bottomIndex === 0 ? 1 : 0
        scrollTarget.value = bottomIndex === 0 ? 'home-stream-bottom' : 'home-stream-bottom-alt'
      }
    }, 50)
  })
}

watch(
  () => ({
    session: chatStore.sessionId,
    role: roleStore.currentRole,
    count: chatStore.messages.length,
    content: chatStore.messages.map(m => `${m.id}:${m.content}:${m.inlineCard?.id || ''}`).join('|'),
  }),
  (next, prev) => {
    if (next.session !== prev.session) {
      // 新对话只有欢迎消息，回到顶部；历史对话定位到最新消息
      scrollTo(next.count <= 1 ? 'top' : 'bottom')
      return
    }
    if (next.role !== prev.role) {
      scrollTo('top')
      return
    }
    scrollTo('bottom')
  },
)

onUnmounted(() => {
  if (timer !== null)
    clearTimeout(timer)
})
</script>

<template>
  <scroll-view
    scroll-y
    scroll-with-animation
    class="home-stream"
    :scroll-into-view="scrollTarget"
  >
    <view class="home-stream__content">
      <view id="home-stream-top" />
      <view id="home-stream-top-alt" />
      <TodayChecklist @action="(c) => emit('cardAction', c)" />
      <MessageBubble
        v-for="(msg, index) in chatStore.messages"
        :key="msg.id"
        :message="msg"
        :last="index === chatStore.messages.length - 1"
        @card-action="(c) => emit('cardAction', c)"
      />
      <view id="home-stream-bottom-alt" />
      <view id="home-stream-bottom" />
    </view>
  </scroll-view>
</template>

<style scoped>
:host {
  display: block;
  width: 100%;
  height: 100%;
}

.home-stream {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
}

.home-stream__content {
  box-sizing: border-box;
  width: 100%;
  padding: 8rpx 24rpx 32rpx;
}
</style>
