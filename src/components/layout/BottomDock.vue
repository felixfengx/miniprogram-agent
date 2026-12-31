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
  <view class="relative w-full border-t border-gray-100 bg-white px-3 pt-2 pb-safe">
    <!-- 录音浮层：松开发送 · 上滑取消 -->
    <view
      v-if="isRecording"
      class="fixed bottom-24 left-0 right-0 z-50 px-6"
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

    <view class="flex items-center gap-2 pb-2">
      <!-- 左：切换键盘 / 语音 -->
      <view
        class="h-10 w-10 center shrink-0 rounded-full bg-gray-100 active:bg-gray-200"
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
        class="h-11 center flex-1 select-none rounded-full transition-colors"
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
        class="h-11 flex flex-1 items-center rounded-full bg-gray-100 px-3"
      >
        <input
          v-model="draftText"
          class="flex-1 bg-transparent text-sm text-gray-900"
          placeholder="问小运，例如：今天有哪几单要提？"
          confirm-type="send"
          :disabled="disabled"
          @confirm="submitText"
        >
        <view
          v-if="draftText.trim()"
          class="ml-2 rounded-full bg-blue-600 px-3 py-1 text-xs text-white font-medium"
          @click="submitText"
        >
          <text>发送</text>
        </view>
      </view>

      <!-- 右：+ 更多（拍照 / 相册） -->
      <view
        class="h-10 w-10 center shrink-0 rounded-full bg-gray-100 active:bg-gray-200"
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
