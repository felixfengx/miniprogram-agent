<script setup lang="ts">
import { useFlowStore } from '@/store'

const emit = defineEmits<{
  jumpMiniProgram: []
}>()

const flowStore = useFlowStore()
</script>

<template>
  <view class="space-y-3">
    <view class="border border-amber-100 rounded-xl bg-amber-50 p-3">
      <view class="text-xs text-amber-800 font-semibold">
        <text>AI 照片预检占位</text>
      </view>
      <view class="mt-1 text-xs text-amber-700 leading-relaxed">
        <text>当前进度：第 {{ flowStore.activeFlow?.step || 1 }} / {{ flowStore.activeFlow?.total || 6 }} 项。正式接入后将在此逐张识别模糊度、签收单完整性与净重。</text>
      </view>
    </view>

    <view class="flex items-center gap-2">
      <view
        class="flex-1 rounded-xl bg-gray-100 py-2.5 text-center text-xs text-gray-800 font-medium"
        @click="flowStore.advanceStep()"
      >
        <text>模拟通过当前项</text>
      </view>
      <view
        class="flex-1 rounded-xl bg-blue-600 py-2.5 text-center text-xs text-white font-medium"
        @click="emit('jumpMiniProgram')"
      >
        <text>跳原小程序拍照</text>
      </view>
    </view>
  </view>
</template>
