<script setup lang="ts">
import type { VoiceRecordResult } from '@/composables/useVoice'
import { ref } from 'vue'
import { useVoice } from '@/composables/useVoice'

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  sendText: [text: string]
  voiceRecorded: [result: VoiceRecordResult]
  pickMedia: [source: 'camera' | 'album']
}>()

/** 默认语音对话条，以说为主 */
const inputMode = ref<'voice' | 'text'>('voice')
const draftText = ref('')
const showMoreActions = ref(false)

const moreActions = [
  { name: '拍照', value: 'camera' },
  { name: '从相册选择', value: 'album' },
]

const {
  isRecording,
  isCancelling,
  handleTouchStart,
  handleTouchMove,
  handleTouchEnd,
  handleTouchCancel,
} = useVoice((result) => {
  emit('voiceRecorded', result)
})

function toggleMode() {
  inputMode.value = inputMode.value === 'voice' ? 'text' : 'voice'
}

function submitText() {
  if (props.disabled)
    return
  const val = draftText.value.trim()
  if (!val)
    return
  emit('sendText', val)
  draftText.value = ''
}

function onVoiceTouchStart(e: TouchEvent) {
  if (props.disabled)
    return
  const y = e.touches?.[0]?.clientY ?? 0
  handleTouchStart(y)
}

function onVoiceTouchMove(e: TouchEvent) {
  const y = e.touches?.[0]?.clientY ?? 0
  handleTouchMove(y)
}

function onSelectMoreAction(payload: { item: { value?: string } }) {
  showMoreActions.value = false
  if (payload.item?.value === 'camera' || payload.item?.value === 'album') {
    emit('pickMedia', payload.item.value)
  }
}
</script>

<template>
  <view class="bottom-dock">
    <!-- 录音浮层：松开发送 · 上滑取消 -->
    <view
      v-if="isRecording"
      class="dock-box fixed bottom-24 left-0 right-0 z-50 px-6"
    >
      <view
        class="rounded-2xl px-5 py-4 text-center shadow-lg"
        :class="isCancelling ? 'bg-red-500 text-white' : 'bg-gray-900/90 text-white'"
      >
        <view class="text-sm font-semibold">
          <text>{{ isCancelling ? '松开手指，取消发送' : '正在聆听…' }}</text>
        </view>
        <view class="mt-1 text-xs opacity-80">
          <text>{{ isCancelling ? '已滑入取消区域' : '松开发送 · 上滑取消' }}</text>
        </view>
      </view>
    </view>

    <view class="dock-row">
      <!-- 左：切换键盘 / 语音 -->
      <view
        class="dock-side-button dock-side-button--left active:bg-gray-200"
        aria-label="切换输入方式"
        @click="toggleMode"
      >
        <text
          class="text-xl text-gray-700"
          :class="inputMode === 'voice' ? 'i-carbon-keyboard' : 'i-carbon-microphone'"
        />
      </view>

      <!-- 中：默认大号语音条 / 文本输入框 -->
      <view
        v-if="inputMode === 'voice'"
        class="dock-main center select-none rounded-full transition-colors"
        :class="isRecording ? (isCancelling ? 'bg-red-500 text-white' : 'bg-blue-700 text-white') : 'bg-blue-600 text-white active:bg-blue-700'"
        @touchstart.prevent="onVoiceTouchStart"
        @touchmove.prevent="onVoiceTouchMove"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchCancel"
      >
        <text class="i-carbon-microphone mr-1.5 text-base" />
        <text class="text-sm font-medium">{{ isRecording ? (isCancelling ? '松开取消' : '松开发送') : '按住说话' }}</text>
      </view>

      <view
        v-else
        class="dock-main flex items-center rounded-full bg-gray-100 px-3"
      >
        <input
          v-model="draftText"
          class="dock-input bg-transparent text-sm text-gray-900"
          placeholder="问小运，例如：今天有哪几单要提？"
          confirm-type="send"
          :disabled="disabled"
          @confirm="submitText"
        >
        <view
          v-if="draftText.trim()"
          class="ml-2 shrink-0 rounded-full bg-blue-600 px-3 py-1 text-xs text-white font-medium"
          @click="submitText"
        >
          <text>发送</text>
        </view>
      </view>

      <!-- 右：+ 更多（拍照 / 相册） -->
      <view
        class="dock-side-button active:bg-gray-200"
        aria-label="更多"
        @click="showMoreActions = true"
      >
        <text class="i-carbon-add text-xl text-gray-700" />
      </view>
    </view>

    <wd-action-sheet
      v-model="showMoreActions"
      :actions="moreActions"
      cancel-text="取消"
      @select="onSelectMoreAction"
    />
  </view>
</template>

<style scoped>
.bottom-dock {
  position: relative;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 100%;
  max-width: 100%;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  border-top: 1px solid #f3f4f6;
}

.dock-row {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
}

.dock-side-button {
  box-sizing: border-box;
  display: flex;
  flex: 0 0 80rpx;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  background-color: #f3f4f6;
  border-radius: 50%;
}

.dock-side-button--left {
  margin-right: 16rpx;
}

.dock-main {
  box-sizing: border-box;
  flex: 1;
  width: 0;
  min-width: 0;
  height: 88rpx;
  margin-right: 16rpx;
  overflow: hidden;
}

.dock-input {
  box-sizing: border-box;
  flex: 1;
  width: 0;
  min-width: 0;
}

.dock-box {
  box-sizing: border-box;
  max-width: 100%;
}
</style>
