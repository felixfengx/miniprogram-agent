<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoleStore } from '@/store'

const emit = defineEmits<{
  openHistory: []
  openProfile: []
  newChat: []
}>()

const roleStore = useRoleStore()

const windowWidth = ref(375)
const capsuleTop = ref(26)
const capsuleHeight = ref(32)
const capsuleRightInset = ref(102)

try {
  const sys = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
  windowWidth.value = sys.windowWidth || 375
  capsuleTop.value = (sys.statusBarHeight ?? 20) + 6
  // #ifdef MP-WEIXIN
  if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.width > 0 && menu.left > 0) {
      capsuleTop.value = menu.top
      capsuleHeight.value = menu.height || 32
      capsuleRightInset.value = windowWidth.value - menu.left + 8
    }
  }
  // #endif
}
catch {
  // 使用默认安全值
}

// 优先以屏幕中线居中；窄屏空间不足时，居中放在两侧按钮之间，避免碰到右侧按钮和微信胶囊
const identityStyle = computed(() => {
  const width = windowWidth.value
  const left = 12 + capsuleHeight.value + 8
  const right = width - capsuleRightInset.value - capsuleHeight.value - 8
  const symmetric = Math.max(0, Math.min(width / 2 - left, right - width / 2) * 2)
  if (symmetric >= 88) {
    return { width: `${symmetric}px`, marginLeft: `${(width - symmetric) / 2}px` }
  }
  return { width: `${Math.max(0, right - left)}px`, marginLeft: `${left}px` }
})

const buttonStyle = computed(() => ({
  top: `${capsuleTop.value}px`,
  width: `${capsuleHeight.value}px`,
  height: `${capsuleHeight.value}px`,
}))
</script>

<template>
  <view
    class="agent-header"
    :style="{ paddingTop: `${capsuleTop}px` }"
  >
    <view
      class="agent-header__button agent-header__button--left"
      :style="buttonStyle"
      aria-label="历史"
      @click="emit('openHistory')"
    >
      <view class="i-carbon-recently-viewed agent-header__icon" />
    </view>

    <view
      class="agent-header__identity"
      :style="identityStyle"
    >
      <view
        class="agent-header__avatar"
        aria-label="小运资料"
        @click="emit('openProfile')"
      >
        <text>运</text>
      </view>
      <text
        class="agent-header__name"
        @click="emit('openProfile')"
      >
        小运
      </text>
      <view
        class="agent-header__role"
        @click="emit('openProfile')"
      >
        <text class="agent-header__role-text">{{ roleStore.roleConfig.roleLabel }} ▾</text>
      </view>
    </view>

    <view
      class="agent-header__button"
      :style="{ ...buttonStyle, right: `${capsuleRightInset}px` }"
      aria-label="新对话"
      @click="emit('newChat')"
    >
      <view class="i-carbon-add-comment agent-header__icon" />
    </view>
  </view>
</template>

<style scoped>
.agent-header {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-shrink: 0;
  justify-content: flex-start;
  width: 100%;
  padding-bottom: 16rpx;
  background-color: #f5f7fa;
}

.agent-header__button {
  position: absolute;
  z-index: 2;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #fff;
  border-radius: 50%;
}

.agent-header__button--left {
  left: 12px;
}

.agent-header__icon {
  width: 18px;
  height: 18px;
  color: #374151;
}

.agent-header__identity {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.agent-header__avatar {
  box-sizing: border-box;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  max-width: 100%;
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
  background-color: #2563eb;
  border-radius: 50%;
}

.agent-header__name {
  display: block;
  max-width: 100%;
  margin-top: 6rpx;
  overflow: hidden;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 40rpx;
  color: #111827;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.agent-header__role {
  box-sizing: border-box;
  max-width: 100%;
  margin-top: 4rpx;
  padding: 2rpx 16rpx;
  background-color: #eaf1ff;
  border-radius: 999rpx;
}

.agent-header__role-text {
  display: block;
  overflow: hidden;
  font-size: 22rpx;
  font-weight: 500;
  line-height: 30rpx;
  color: #2563eb;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
