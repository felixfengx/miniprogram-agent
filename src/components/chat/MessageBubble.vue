<script setup lang="ts">
import type { ActionCardItem, ChatMessage } from '@/types'
import InlineActionCard from './InlineActionCard.vue'

defineProps<{
  message: ChatMessage
  last?: boolean
}>()

const emit = defineEmits<{
  cardAction: [card: ActionCardItem]
}>()
</script>

<template>
  <view
    class="message-row flex"
    :class="[message.sender === 'user' ? 'justify-end' : 'justify-start', { 'message-row--last': last }]"
  >
    <view
      class="message-bubble rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
      :class="message.sender === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'"
    >
      <text>{{ message.content || (message.streaming ? '思考中…' : '') }}</text>
      <text
        v-if="message.streaming && message.content"
        class="ml-0.5 text-blue-500"
      >
        ▍
      </text>
      <InlineActionCard
        v-if="message.inlineCard"
        :card="message.inlineCard"
        @action="(card) => emit('cardAction', card)"
      />
    </view>
  </view>
</template>

<style scoped>
.message-row {
  box-sizing: border-box;
  width: 100%;
  margin-bottom: 24rpx;
}

.message-row--last {
  margin-bottom: 0;
}

.message-bubble {
  box-sizing: border-box;
  max-width: 82%;
  word-break: break-all;
  white-space: pre-wrap;
}
</style>
