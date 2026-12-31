<script setup lang="ts">
import type { ActionCardItem, ChatMessage } from '@/types'
import InlineActionCard from './InlineActionCard.vue'

defineProps<{
  message: ChatMessage
}>()

const emit = defineEmits<{
  cardAction: [card: ActionCardItem]
}>()
</script>

<template>
  <view
    class="w-full flex"
    :class="message.sender === 'user' ? 'justify-end' : 'justify-start'"
  >
    <view
      class="max-w-82% rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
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
