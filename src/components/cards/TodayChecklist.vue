<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import { useCardsStore } from '@/store'

const emit = defineEmits<{
  action: [card: ActionCardItem]
}>()

const cardsStore = useCardsStore()
</script>

<template>
  <view class="checklist">
    <view class="checklist__header">
      <text>今天要办的事</text>
    </view>
    <view
      v-for="(card, index) in cardsStore.roleCards"
      :key="card.id"
      class="checklist__row"
      :class="{ 'checklist__row--divided': index > 0 }"
    >
      <text
        v-if="card.status === 'done'"
        class="checklist__check"
      >
        ✓
      </text>
      <text
        class="checklist__text"
        :class="{ 'checklist__text--done': card.status === 'done' }"
      >
        {{ card.title }}
      </text>
      <view
        v-if="card.status !== 'done'"
        class="checklist__button"
        @click="emit('action', card)"
      >
        <text>{{ card.actionLabel }}</text>
      </view>
    </view>
    <view
      v-if="cardsStore.roleCards.length === 0"
      class="checklist__empty"
    >
      <text>今天暂无待办事项</text>
    </view>
  </view>
</template>

<style scoped>
.checklist {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  margin-bottom: 32rpx;
  padding: 8rpx 28rpx;
  overflow: hidden;
  background-color: #fff;
  border-radius: 28rpx;
}

.checklist__header {
  padding: 20rpx 0 12rpx;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
  color: #111827;
}

.checklist__row {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 96rpx;
  padding: 18rpx 0;
}

.checklist__row--divided {
  border-top: 1px solid #f0f1f3;
}

.checklist__text {
  display: block;
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  line-height: 40rpx;
  color: #1f2937;
  word-break: break-all;
}

.checklist__text--done {
  color: #9ca3af;
  text-decoration: line-through;
}

.checklist__check {
  flex-shrink: 0;
  margin-right: 12rpx;
  font-size: 26rpx;
  color: #9ca3af;
}

.checklist__button {
  box-sizing: border-box;
  flex-shrink: 0;
  margin-left: 16rpx;
  padding: 8rpx 24rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #2563eb;
  white-space: nowrap;
  background-color: #eff4ff;
  border-radius: 999rpx;
}

.checklist__empty {
  padding: 20rpx 0 24rpx;
  font-size: 26rpx;
  color: #9ca3af;
}
</style>
