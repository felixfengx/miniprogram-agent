<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import { computed } from 'vue'
import { useCardsStore } from '@/store'

const props = defineProps<{
  card: ActionCardItem
}>()

const emit = defineEmits<{
  action: [card: ActionCardItem]
}>()

const cardsStore = useCardsStore()
const current = computed(() => cardsStore.items.find(item => item.id === props.card.id) || props.card)
</script>

<template>
  <view class="inline-card">
    <text
      class="inline-card__text"
      :class="{ 'inline-card__text--done': current.status === 'done' }"
    >
      {{ current.title }}
    </text>
    <text
      v-if="current.status === 'done'"
      class="inline-card__done"
    >
      已办
    </text>
    <view
      v-else
      class="inline-card__button"
      @click="emit('action', current)"
    >
      <text>{{ current.actionLabel }}</text>
    </view>
  </view>
</template>

<style scoped>
.inline-card {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 16rpx;
  padding: 18rpx 20rpx;
  background-color: #f5f8ff;
  border: 1px solid #dbeafe;
  border-radius: 20rpx;
}

.inline-card__text {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  line-height: 38rpx;
  color: #1f2937;
  word-break: break-all;
}

.inline-card__text--done {
  color: #9ca3af;
  text-decoration: line-through;
}

.inline-card__done {
  flex-shrink: 0;
  margin-left: 16rpx;
  font-size: 24rpx;
  color: #9ca3af;
}

.inline-card__button {
  box-sizing: border-box;
  flex-shrink: 0;
  margin-left: 16rpx;
  padding: 6rpx 20rpx;
  font-size: 24rpx;
  color: #2563eb;
  white-space: nowrap;
  background-color: #e6efff;
  border-radius: 999rpx;
}
</style>
