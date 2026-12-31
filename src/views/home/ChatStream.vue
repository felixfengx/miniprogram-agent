<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import MessageBubble from '@/components/chat/MessageBubble.vue'
import { useChatStore } from '@/store'

const emit = defineEmits<{
  cardAction: [card: ActionCardItem]
}>()

const chatStore = useChatStore()
</script>

<template>
  <scroll-view
    scroll-y
    class="h-full flex-1"
  >
    <view class="box-border w-full px-3 py-3">
      <MessageBubble
        v-for="(msg, index) in chatStore.messages"
        :key="msg.id"
        :message="msg"
        :last="index === chatStore.messages.length - 1"
        @card-action="(c) => emit('cardAction', c)"
      />
    </view>
  </scroll-view>
</template>
