<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoleStore } from '@/store'

const emit = defineEmits<{
  openHistory: []
  openProfile: []
  newChat: []
}>()

const roleStore = useRoleStore()

const statusBarHeight = ref(20)
const navBarHeight = ref(56)
const capsuleRightInset = ref(96)

const headerPaddingTop = computed(() => `${statusBarHeight.value}px`)
const headerStyle = computed(() => ({
  paddingTop: headerPaddingTop.value,
  minHeight: `${navBarHeight.value}px`,
}))

onMounted(() => {
  try {
    const sys = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    statusBarHeight.value = sys.statusBarHeight || 20
    // #ifdef MP-WEIXIN
    if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
      const menu = uni.getMenuButtonBoundingClientRect()
      const gap = Math.max(4, menu.top - statusBarHeight.value)
      navBarHeight.value = Math.max(52, menu.height + gap * 2 + 10)
      capsuleRightInset.value = Math.max(92, sys.windowWidth - menu.left + 8)
    }
    // #endif
  }
  catch {
    // 使用默认安全值
  }
})
</script>

<template>
  <view
    class="box-border w-full border-b border-gray-100 bg-white/95 px-3 pb-2"
    :style="headerStyle"
  >
    <view
      class="flex items-center justify-between"
      :style="{ paddingRight: `${capsuleRightInset}px` }"
    >
      <!-- 左：历史 -->
      <view
        class="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1.5 active:bg-gray-200"
        @click="emit('openHistory')"
      >
        <text class="i-carbon-recently-viewed text-base text-gray-700" />
        <text class="text-xs text-gray-700">历史</text>
      </view>

      <!-- 中：小运头像 + 名字 + 角色标签 -->
      <view
        class="flex items-center gap-2 rounded-2xl px-2 py-1 active:bg-gray-50"
        @click="emit('openProfile')"
      >
        <view class="h-8 w-8 center shrink-0 rounded-full bg-blue-600">
          <text class="text-xs text-white font-bold">运</text>
        </view>
        <view class="flex flex-col leading-tight">
          <text class="text-sm text-gray-900 font-semibold">小运</text>
          <view class="mt-0.5 flex items-center gap-0.5">
            <text class="text-2xs text-blue-600 font-medium">{{ roleStore.roleConfig.roleLabel }} ▾</text>
          </view>
        </view>
      </view>

      <!-- 右：新对话（已避让微信右上角胶囊） -->
      <view
        class="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1.5 active:bg-gray-200"
        @click="emit('newChat')"
      >
        <text class="i-carbon-add text-base text-gray-700" />
        <text class="text-xs text-gray-700">新对话</text>
      </view>
    </view>
  </view>
</template>
