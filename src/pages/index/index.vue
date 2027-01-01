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
import { useChatStore, useFlowStore, useRoleStore } from '@/store'
import ChatStream from '@/views/home/ChatStream.vue'

definePage({
  type: 'home',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '小运助手',
  },
})

const chatStore = useChatStore()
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
  <view class="home-page">
    <AgentHeader
      @open-history="historyVisible = true"
      @open-profile="profileVisible = true"
      @new-chat="chatStore.startNewSession()"
    />

    <!-- 统一滚动流：顶部今日清单，下方接对话消息 -->
    <view class="home-page__stream">
      <ChatStream
        class="home-page__stream-comp"
        @card-action="handleCardAction"
      />
    </view>

    <!-- 半屏办事面板（停在 BottomDock 上方，不遮挡输入框） -->
    <TaskSheet @jump-mini-program="handleJumpFromSheet" />
    <FlowProgressBar />

    <BottomDock
      :disabled="isStreaming"
      @send-text="sendText"
      @voice-recorded="sendVoice"
      @pick-media="handlePickMedia"
    />

    <ProfileSheet v-model="profileVisible" />
    <HistoryDrawer v-model="historyVisible" />
  </view>
</template>

<style scoped>
.home-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

.home-page__stream {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
  overflow: hidden;
}

.home-page__stream-comp {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
