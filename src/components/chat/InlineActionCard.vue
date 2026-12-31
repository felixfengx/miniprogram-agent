<script setup lang="ts">
import type { ActionCardItem } from '@/types'

defineProps<{
  card: ActionCardItem
}>()

const emit = defineEmits<{
  action: [card: ActionCardItem]
}>()
</script>

<template>
  <view
    class="mt-2 flex items-center justify-between gap-2 border border-blue-100 rounded-xl bg-blue-50/70 px-3 py-2.5"
    @click="emit('action', card)"
  >
    <view class="min-w-0 flex-1">
      <view class="truncate text-xs text-gray-900 font-semibold">
        <text>{{ card.title }}</text>
      </view>
      <view class="mt-0.5 truncate text-2xs text-gray-500">
        <text>{{ card.statusText || card.subtitle }}</text>
      </view>
    </view>
    <view class="shrink-0 rounded-full bg-blue-600 px-2.5 py-1 text-2xs text-white">
      <text>{{ card.actionLabel }}</text>
    </view>
  </view>
</template>
