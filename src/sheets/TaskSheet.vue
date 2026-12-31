<script setup lang="ts">
import { useFlowStore } from '@/store'
import PhotoCheckSheet from './PhotoCheckSheet.vue'

const emit = defineEmits<{
  jumpMiniProgram: []
}>()

const flowStore = useFlowStore()
</script>

<template>
  <!-- 停在底部输入框上方，不遮挡 BottomDock，方便办理中随时语音/打字提问 -->
  <view
    v-if="flowStore.sheetVisible && flowStore.activeFlow"
    class="border-t border-gray-200 rounded-t-3xl bg-white px-4 pb-4 pt-3 shadow-xl"
  >
    <view class="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-200" />

    <view class="mb-3 flex items-center justify-between">
      <view class="min-w-0 flex items-center gap-2">
        <text class="truncate text-sm text-gray-900 font-semibold">{{ flowStore.activeFlow.title }}</text>
        <text class="shrink-0 text-xs text-blue-600">{{ flowStore.activeFlow.step }}/{{ flowStore.activeFlow.total }}</text>
      </view>
      <view class="flex shrink-0 items-center gap-2">
        <view
          class="rounded-full bg-gray-100 px-2.5 py-1 text-2xs text-gray-600"
          @click="flowStore.pauseFlow()"
        >
          <text>暂存</text>
        </view>
        <view
          class="rounded-full bg-gray-100 px-2.5 py-1 text-2xs text-gray-600"
          @click="flowStore.collapseToBar()"
        >
          <text>收起</text>
        </view>
      </view>
    </view>

    <PhotoCheckSheet
      v-if="flowStore.activeFlow.sheetName === 'photo-check'"
      @jump-mini-program="emit('jumpMiniProgram')"
    />
    <view
      v-else
      class="rounded-xl bg-gray-50 p-3 text-xs text-gray-600"
    >
      <text>通用办事面板占位</text>
    </view>

    <view class="mt-3 flex justify-end">
      <view
        class="rounded-full bg-green-600 px-4 py-1.5 text-xs text-white font-medium"
        @click="flowStore.finishFlow()"
      >
        <text>完成提交（模拟）</text>
      </view>
    </view>
  </view>
</template>
