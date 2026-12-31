<script setup lang="ts">
import { ref } from 'vue'
import { useRoleStore } from '@/store'

const emit = defineEmits<{
  openHistory: []
  openProfile: []
  newChat: []
}>()

const roleStore = useRoleStore()

const capsuleTop = ref(26)
const capsuleHeight = ref(32)
const capsuleBottom = ref(6)
const capsuleRightInset = ref(102)

try {
  const sys = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
  const statusBarHeight = sys.statusBarHeight ?? 20
  capsuleTop.value = statusBarHeight + 6
  // #ifdef MP-WEIXIN
  if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.width > 0 && menu.left > 0) {
      capsuleTop.value = menu.top
      capsuleHeight.value = menu.height || 32
      capsuleBottom.value = Math.max(0, menu.top - statusBarHeight)
      capsuleRightInset.value = sys.windowWidth - menu.left + 8
    }
  }
  // #endif
}
catch {
  // 使用默认安全值
}
</script>

<template>
  <view
    class="agent-header"
    :style="{
      paddingTop: `${capsuleTop}px`,
      paddingRight: `${capsuleRightInset}px`,
      paddingBottom: `${capsuleBottom}px`,
    }"
  >
    <view
      class="agent-header__row"
      :style="{ height: `${capsuleHeight}px` }"
    >
      <!-- 左：历史 -->
      <view
        class="agent-header__button"
        :style="{ width: `${capsuleHeight}px`, height: `${capsuleHeight}px` }"
        aria-label="历史"
        @click="emit('openHistory')"
      >
        <view class="i-carbon-recently-viewed agent-header__icon" />
      </view>

      <!-- 中：小运头像 + 名字 + 角色标签 -->
      <view class="agent-header__center">
        <view
          class="agent-header__identity"
          @click="emit('openProfile')"
        >
          <view
            class="agent-header__avatar"
            :style="{ width: `${capsuleHeight}px`, height: `${capsuleHeight}px` }"
          >
            <text>运</text>
          </view>
          <view class="agent-header__info">
            <text class="agent-header__name">小运</text>
            <text class="agent-header__role">{{ roleStore.roleConfig.roleLabel }} ▾</text>
          </view>
        </view>
      </view>

      <!-- 右：新对话（位于微信右上角胶囊左侧） -->
      <view
        class="agent-header__button"
        :style="{ width: `${capsuleHeight}px`, height: `${capsuleHeight}px` }"
        aria-label="新对话"
        @click="emit('newChat')"
      >
        <view class="i-carbon-add-comment agent-header__icon" />
      </view>
    </view>
  </view>
</template>

<style scoped>
.agent-header {
  box-sizing: border-box;
  flex-shrink: 0;
  width: 100%;
  padding-left: 12px;
  background-color: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid #f3f4f6;
}

.agent-header__row {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
}

.agent-header__button {
  box-sizing: border-box;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #f3f4f6;
  border-radius: 50%;
}

.agent-header__icon {
  width: 18px;
  height: 18px;
  color: #374151;
}

.agent-header__center {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0 8px;
  overflow: hidden;
}

.agent-header__identity {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.agent-header__avatar {
  box-sizing: border-box;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  margin-right: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background-color: #2563eb;
  border-radius: 50%;
}

.agent-header__info {
  box-sizing: border-box;
  min-width: 0;
  overflow: hidden;
}

.agent-header__name,
.agent-header__role {
  display: block;
  overflow: hidden;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.agent-header__name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.agent-header__role {
  font-size: 10px;
  font-weight: 500;
  color: #2563eb;
}
</style>
