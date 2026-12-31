<script setup lang="ts">
import { computed } from 'vue'
import { useChatStore } from '@/store'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const chatStore = useChatStore()

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
})

function handleSelect(id: string) {
  chatStore.selectSession(id)
  visible.value = false
}

function handleNewChat() {
  chatStore.startNewSession()
  visible.value = false
}
</script>

<template>
  <wd-popup
    v-model="visible"
    position="left"
    custom-style="width: 74vw; height: 100vh;"
  >
    <view class="box-border h-full flex flex-col bg-white px-4 pb-6 pt-14 pb-safe">
      <view class="mb-4 flex items-center justify-between">
        <text class="text-base text-gray-900 font-semibold">历史对话</text>
        <view
          class="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-600 font-medium"
          @click="handleNewChat"
        >
          <text>+ 新对话</text>
        </view>
      </view>

      <scroll-view
        scroll-y
        class="flex-1"
      >
        <view>
          <view
            v-for="(sess, index) in chatStore.sessions"
            :key="sess.id"
            class="border rounded-xl p-3"
            :class="[
              chatStore.sessionId === sess.id ? 'border-blue-500 bg-blue-50/50' : 'border-gray-100 bg-gray-50',
              index < chatStore.sessions.length - 1 ? 'mb-2' : '',
            ]"
            @click="handleSelect(sess.id)"
          >
            <view class="truncate text-sm text-gray-900 font-medium">
              <text>{{ sess.title }}</text>
            </view>
            <view class="mt-1 truncate text-xs text-gray-500">
              <text>{{ sess.preview }}</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </wd-popup>
</template>
