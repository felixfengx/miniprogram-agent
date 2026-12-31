<script setup lang="ts">
import type { ActionCardItem } from '@/types'
import { ref } from 'vue'
import { executeUiAction } from '@/agent/ui-action'
import AgentHeader from '@/components/layout/AgentHeader.vue'
import BottomDock from '@/components/layout/BottomDock.vue'
import HistoryDrawer from '@/components/layout/HistoryDrawer.vue'
import ProfileSheet from '@/components/layout/ProfileSheet.vue'
import { useChatStream } from '@/composables/useChatStream'
import { MINI_PROGRAMS } from '@/config'
import FlowProgressBar from '@/sheets/FlowProgressBar.vue'
import TaskSheet from '@/sheets/TaskSheet.vue'
import { useCardsStore, useChatStore, useFlowStore, useRoleStore } from '@/store'
import ChatStream from '@/views/home/ChatStream.vue'
import TodayCards from '@/views/home/TodayCards.vue'

definePage({
  type: 'home',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '小运助手',
  },
})

const chatStore = useChatStore()
const cardsStore = useCardsStore()
const flowStore = useFlowStore()
const roleStore = useRoleStore()
const { isStreaming, sendText, sendVoice } = useChatStream()

const profileVisible = ref(false)
const historyVisible = ref(false)

function handleCardAction(card: ActionCardItem) {
  if (card.actionType === 'sheet') {
    flowStore.startFlow({
      id: `flow_${card.id}`,
      title: card.tag,
      step: 2,
      total: 6,
      sheetName: card.sheetName || 'task',
      cardId: card.id,
    })
    return
  }

  if (card.actionType === 'miniprogram') {
    const targetKey = card.targetMiniProgram || roleStore.currentRole
    const targetApp = MINI_PROGRAMS[targetKey]
    executeUiAction({
      action: 'navigateToMiniProgram',
      appId: targetApp.appId,
      path: card.targetPath,
      extraData: card.extraData,
    }).catch(() => {
      uni.showToast({ title: '跳转原小程序（需真机/开发者工具预览）', icon: 'none' })
    })
    return
  }

  sendText(`帮我看看：${card.title}`)
}

function handleJumpFromSheet() {
  const targetApp = MINI_PROGRAMS[roleStore.currentRole]
  executeUiAction({
    action: 'navigateToMiniProgram',
    appId: targetApp.appId,
  }).catch(() => {
    uni.showToast({ title: `将跳转至${targetApp.name}（已预填）`, icon: 'none' })
  })
}

function handlePickMedia(source: 'camera' | 'album') {
  uni.chooseImage({
    count: 1,
    sourceType: [source],
    success: () => {
      uni.showToast({ title: '已选择图片（待接入预检）', icon: 'none' })
    },
  })
}
</script>

<template>
  <view class="home-page flex flex-col overflow-hidden bg-#F5F7FA">
    <!-- 顶部自定义导航栏（已避让微信胶囊） -->
    <AgentHeader
      @open-history="historyVisible = true"
      @open-profile="profileVisible = true"
      @new-chat="chatStore.startNewSession()"
    />

    <!-- 状态 A：今日状态（办事卡铺满，底部露出最近一句对话摘要） -->
    <template v-if="chatStore.viewState === 'today'">
      <scroll-view
        scroll-y
        class="min-h-0 flex-1"
      >
        <TodayCards @card-action="handleCardAction" />
      </scroll-view>

      <!-- 折叠的最近一句对话预览：点击切入对话状态 -->
      <view
        v-if="chatStore.latestMessage"
        class="chat-preview border border-gray-100 rounded-2xl bg-white shadow-sm"
        @click="chatStore.setViewState('chat')"
      >
        <view class="chat-preview__content">
          <text class="i-carbon-chat mr-2 shrink-0 text-sm text-blue-600" />
          <text class="chat-preview__text text-xs text-gray-600">{{ chatStore.latestMessage.content }}</text>
        </view>
        <text class="ml-2 shrink-0 text-2xs text-blue-600">展开对话 ▴</text>
      </view>
    </template>

    <!-- 状态 B：对话状态（顶部收成细栏“今天还有 N 件事 ▾”，对话占满屏幕） -->
    <template v-else>
      <view
        class="flex items-center justify-between border-b border-blue-100 bg-blue-50/80 px-4 py-2"
        @click="chatStore.setViewState('today')"
      >
        <text class="text-xs text-blue-700 font-medium">今天还有 {{ cardsStore.activeCards.length }} 件事 ▾</text>
        <text class="text-2xs text-blue-500">返回今日待办</text>
      </view>

      <view class="min-h-0 flex flex-1 flex-col">
        <ChatStream @card-action="handleCardAction" />
      </view>
    </template>

    <!-- 半屏办事面板（停在 BottomDock 上方，不遮挡输入框） -->
    <TaskSheet @jump-mini-program="handleJumpFromSheet" />

    <!-- 面板收起或暂停时的流程进度条 -->
    <FlowProgressBar />

    <!-- 底部语音优先交互条（无 Tab） -->
    <BottomDock
      :disabled="isStreaming"
      @send-text="sendText"
      @voice-recorded="sendVoice"
      @pick-media="handlePickMedia"
    />

    <!-- 头像资料页 & 历史会话抽屉 -->
    <ProfileSheet v-model="profileVisible" />
    <HistoryDrawer v-model="historyVisible" />
  </view>
</template>

<style scoped>
.home-page {
  box-sizing: border-box;
  width: 100%;
  height: 100vh;
}

.chat-preview {
  box-sizing: border-box;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  margin: 0 24rpx 16rpx;
  padding: 20rpx 28rpx;
}

.chat-preview__content {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  overflow: hidden;
}

.chat-preview__text {
  display: block;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
