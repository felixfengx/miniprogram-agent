<script setup lang="ts">
import type { UserRole } from '@/types'
import { computed } from 'vue'
import { ROLE_OPTIONS } from '@/config'
import { useRoleStore, useUserStore } from '@/store'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const roleStore = useRoleStore()
const userStore = useUserStore()

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
})

const capabilitiesByRole: Record<UserRole, string[]> = {
  driver: [
    '每日主动梳理提货安排与厂区排队情况',
    '上传前 AI 预检签收照与净重，减少审核驳回',
    '语音查单、核对核减扣款、推荐返程货源',
  ],
  deliver: [
    '扫码查单并列出缺失的卸车照或签收码',
    '快速跳转送达宝原小程序完成配送确认',
    '同步查看近期配送历史与异常提醒',
  ],
  consignee: [
    '车辆临近到场时主动推送提醒',
    '一键准备批量收货，直达原小程序确认',
    '拍照加一句话快速生成异常反馈草稿',
  ],
}

function handleSelectRole(role: UserRole) {
  roleStore.setRole(role)
  uni.showToast({
    title: `已切换为${roleStore.roleConfig.roleLabel}`,
    icon: 'none',
  })
}

function handleBindAccount(role: UserRole) {
  const bound = userStore.bindings[role]
  if (bound)
    return
  userStore.setBinding(role, true)
  uni.showToast({ title: '已触发绑定占位', icon: 'none' })
}
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    custom-style="border-radius: 24rpx 24rpx 0 0; overflow: hidden;"
  >
    <view class="bg-white px-4 pb-6 pt-4 pb-safe">
      <!-- 顶部标题 -->
      <view class="mb-4 flex items-center justify-between">
        <view class="flex items-center gap-2.5">
          <view class="h-10 w-10 center rounded-full bg-blue-600">
            <text class="text-sm text-white font-bold">运</text>
          </view>
          <view>
            <view class="text-base text-gray-900 font-semibold">
              <text>小运 · 物流业务助手</text>
            </view>
            <view class="text-xs text-gray-500">
              <text>专注提效，不替代原小程序重交互页面</text>
            </view>
          </view>
        </view>
        <view
          class="p-1.5 text-gray-400"
          @click="visible = false"
        >
          <text class="i-carbon-close text-xl" />
        </view>
      </view>

      <!-- 1. 角色切换 -->
      <view class="mb-4">
        <view class="mb-2 text-xs text-gray-500 font-medium">
          <text>当前角色</text>
        </view>
        <view class="grid grid-cols-3 gap-2">
          <view
            v-for="opt in ROLE_OPTIONS"
            :key="opt.key"
            class="border rounded-xl px-2 py-2.5 text-center"
            :class="roleStore.currentRole === opt.key ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 bg-gray-50 text-gray-700'"
            @click="handleSelectRole(opt.key)"
          >
            <text class="text-sm font-medium">{{ opt.roleLabel }}</text>
          </view>
        </view>
      </view>

      <!-- 2. 账号绑定 -->
      <view class="mb-4">
        <view class="mb-2 text-xs text-gray-500 font-medium">
          <text>小程序账号绑定</text>
        </view>
        <view class="rounded-xl bg-gray-50">
          <view
            v-for="(opt, index) in ROLE_OPTIONS"
            :key="opt.key"
            class="flex items-center justify-between px-3 py-2.5"
            :class="index > 0 ? 'account-binding--divided' : ''"
          >
            <view>
              <text class="text-sm text-gray-800">{{ opt.name }}</text>
            </view>
            <view
              v-if="userStore.bindings[opt.key]"
              class="text-xs text-green-600"
            >
              <text>已互通</text>
            </view>
            <view
              v-else
              class="rounded-full bg-blue-600 px-2.5 py-1 text-xs text-white"
              @click="handleBindAccount(opt.key)"
            >
              <text>去绑定</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 3. 订阅消息开关 -->
      <view class="mb-4 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">
        <view>
          <view class="text-sm text-gray-800">
            <text>业务事件提醒</text>
          </view>
          <view class="text-2xs text-gray-500">
            <text>到货提醒、照片驳回、结算到账微信通知</text>
          </view>
        </view>
        <wd-switch
          :model-value="userStore.subscribeNotify"
          size="22px"
          @update:model-value="(v: boolean) => userStore.toggleSubscribe(v)"
        />
      </view>

      <!-- 4. 小运能帮你做什么 -->
      <view>
        <view class="mb-2 text-xs text-gray-500 font-medium">
          <text>小运能帮你做什么（{{ roleStore.roleConfig.roleLabel }}）</text>
        </view>
        <view class="rounded-xl bg-blue-50/60 px-3 py-2.5">
          <view
            v-for="(item, idx) in capabilitiesByRole[roleStore.currentRole]"
            :key="idx"
            class="text-xs text-gray-700 leading-relaxed"
            :class="idx < capabilitiesByRole[roleStore.currentRole].length - 1 ? 'mb-1.5' : ''"
          >
            <text>• {{ item }}</text>
          </view>
        </view>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped>
.account-binding--divided {
  border-top: 1px solid #f3f4f6;
}
</style>
