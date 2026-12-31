<script setup lang="ts">
import { useUserStore } from '@/store'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '登录',
  },
})

const userStore = useUserStore()

function handleMockLogin() {
  userStore.setLogin({
    token: 'mock_token_placeholder',
    nickname: '微信用户',
  })
  uni.reLaunch({ url: '/pages/index/index' })
}
</script>

<template>
  <view class="h-screen flex flex-col items-center justify-center bg-#F5F7FA px-8">
    <view class="mb-4 h-16 w-16 center rounded-2xl bg-blue-600">
      <text class="text-2xl text-white font-bold">运</text>
    </view>
    <view class="text-lg text-gray-900 font-semibold">
      <text>小运 · 物流业务智能助手</text>
    </view>
    <view class="mt-2 text-center text-xs text-gray-500">
      <text>微信授权登录占位页（正式接入后调用 wx.login 换取业务 Token）</text>
    </view>
    <view
      class="mt-8 w-full rounded-full bg-blue-600 py-3 text-center text-sm text-white font-medium active:bg-blue-700"
      @click="handleMockLogin"
    >
      <text>微信一键登录（占位）</text>
    </view>
  </view>
</template>
