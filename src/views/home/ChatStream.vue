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
    <view class="px-3 py-3 space-y-3">
      <MessageBubble
        v-for="msg in chatStore.messages"
        :key="msg.id"
        :message="msg"
        @card-action="(c) => emit('cardAction', c)"
      />
    </view>
  </scroll-view>
</template>
