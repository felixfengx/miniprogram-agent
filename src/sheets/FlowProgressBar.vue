<script setup lang="ts">
import { computed } from 'vue'
import { useFlowStore } from '@/store'

const flowStore = useFlowStore()

const isPaused = computed(() => flowStore.activeFlow?.status === 'paused')

const label = computed(() => {
  const f = flowStore.activeFlow
  if (!f)
    return ''
  const stateText = f.status === 'paused' ? '已暂停' : '进行中'
  return `${f.title + stateText} · ${f.step}/${f.total}`
})
</script>

<template>
  <view
    v-if="flowStore.showProgressBar && flowStore.activeFlow"
    class="flex items-center justify-between border-t px-3 py-2"
    :class="isPaused ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-blue-50 border-blue-100 text-blue-700'"
    @click="flowStore.openSheet()"
  >
    <view class="min-w-0 flex items-center gap-2">
      <view
        class="h-2 w-2 shrink-0 rounded-full"
        :class="isPaused ? 'bg-gray-400' : 'bg-blue-600'"
      />
      <text class="truncate text-xs font-medium">{{ label }}</text>
    </view>
    <text class="ml-2 shrink-0 text-xs">{{ isPaused ? '继续 ›' : '回到办理 ›' }}</text>
  </view>
</template>
