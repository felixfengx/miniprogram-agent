<script setup lang="ts">
import type { ActionCardItem } from '@/types'

defineProps<{
  card: ActionCardItem
  last?: boolean
}>()

const emit = defineEmits<{
  action: [card: ActionCardItem]
}>()
</script>

<template>
  <view
    class="action-card border border-gray-100 rounded-2xl bg-white p-3.5 shadow-sm"
    :class="{ 'action-card--last': last }"
  >
    <view class="mb-1.5 flex flex-wrap items-center justify-between">
      <view class="min-w-0 flex flex-wrap items-center gap-1.5">
        <view
          class="rounded-md px-2 py-0.5 text-2xs font-medium"
          :class="card.priority === 'urgent' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'"
        >
          <text>{{ card.tag }}</text>
        </view>
        <text
          v-if="card.statusText"
          class="text-2xs"
          :class="card.status === 'submitted' ? 'text-green-600' : card.status === 'paused' ? 'text-gray-500' : 'text-amber-600'"
        >
          {{ card.statusText }}
        </text>
      </view>
      <text
        v-if="card.actionType === 'miniprogram'"
        class="text-3xs text-gray-400"
      >
        跳原小程序·已预填
      </text>
    </view>

    <view class="text-sm text-gray-900 font-semibold leading-snug">
      <text>{{ card.title }}</text>
    </view>
    <view class="mt-1 text-xs text-gray-500 leading-relaxed">
      <text>{{ card.subtitle }}</text>
    </view>

    <view class="mt-3 flex justify-end">
      <view
        v-if="card.status === 'submitted' || card.status === 'done'"
        class="rounded-full bg-green-50 px-3 py-1.5 text-xs text-green-700 font-medium"
      >
        <text>已提交</text>
      </view>
      <view
        v-else
        class="rounded-full bg-blue-600 px-3.5 py-1.5 text-xs text-white font-medium active:bg-blue-700"
        @click="emit('action', card)"
      >
        <text>{{ card.status === 'paused' ? '继续办理' : card.actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.action-card {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  margin: 0 0 24rpx;
  word-break: break-all;
}

.action-card--last {
  margin-bottom: 0;
}
</style>
