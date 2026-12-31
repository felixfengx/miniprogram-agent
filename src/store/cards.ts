import type { ActionCardItem, CardStatus, UserRole } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useRoleStore } from './role'

const INITIAL_MOCK_CARDS: ActionCardItem[] = [
  {
    id: 'drv-1',
    role: 'driver',
    tag: '照片预检',
    title: '运单 YD2026123101 签收照片需补传',
    subtitle: '1 张签收单较模糊，建议重拍后提交',
    statusText: '1 张照片待重拍',
    status: 'pending',
    priority: 'urgent',
    actionLabel: '去预检补传',
    actionType: 'sheet',
    sheetName: 'photo-check',
  },
  {
    id: 'drv-2',
    role: 'driver',
    tag: '今日提货',
    title: '昆山润滑油厂 · 现场排队 12 辆',
    subtitle: '建议 09:30 前到场扫码取号（单号 YD2026123108）',
    statusText: '待到场取号',
    status: 'pending',
    priority: 'normal',
    actionLabel: '去排队取号',
    actionType: 'miniprogram',
    targetMiniProgram: 'driver',
    targetPath: 'pages/queue/index',
    extraData: { waybillNo: 'YD2026123108' },
  },
  {
    id: 'drv-3',
    role: 'driver',
    tag: '回程货源',
    title: '苏州 → 合肥 返程匹配 2 个货源',
    subtitle: '适配 9.6 米厢车，已按常用车辆预填报价',
    statusText: '可一键报价',
    status: 'pending',
    priority: 'low',
    actionLabel: '查看并报价',
    actionType: 'miniprogram',
    targetMiniProgram: 'driver',
    targetPath: 'pages/goods/list',
  },
  {
    id: 'drv-4',
    role: 'driver',
    tag: '核减协议',
    title: '运单 YD2026122905 核减协议待签署',
    subtitle: '扣款明细已生成，可先问小运核对原因',
    statusText: '待签署',
    status: 'pending',
    priority: 'normal',
    actionLabel: '了解原因',
    actionType: 'chat',
  },
  {
    id: 'drv-done-1',
    role: 'driver',
    tag: '提货完成',
    title: '运单 YD2026123012 已完成提货',
    subtitle: '今天 08:15 提交成功',
    statusText: '已提交',
    status: 'done',
    priority: 'low',
    actionLabel: '已完成',
    actionType: 'sheet',
    sheetName: 'task',
  },
  {
    id: 'del-1',
    role: 'deliver',
    tag: '待送达',
    title: '配送单 PS2026123102 还差卸车照片',
    subtitle: '扫码已核验 12 托，补齐卸车照与签收码即可提交',
    statusText: '缺 1 项材料',
    status: 'pending',
    priority: 'urgent',
    actionLabel: '去补齐材料',
    actionType: 'sheet',
    sheetName: 'photo-check',
  },
  {
    id: 'con-1',
    role: 'consignee',
    tag: '即将到货',
    title: '2 单润滑油预计 15 分钟后到达',
    subtitle: '车牌 沪A·88219，可提前准备好一键批量收货',
    statusText: '即将到场',
    status: 'pending',
    priority: 'urgent',
    actionLabel: '准备收货',
    actionType: 'miniprogram',
    targetMiniProgram: 'consignee',
    targetPath: 'pages/receive/batch',
  },
]

export const useCardsStore = defineStore('cards', () => {
  const items = ref<ActionCardItem[]>([...INITIAL_MOCK_CARDS])
  const roleStore = useRoleStore()

  const roleCards = computed(() =>
    items.value.filter(c => c.role === roleStore.currentRole),
  )

  const activeCards = computed(() =>
    roleCards.value.filter(c => c.status !== 'done'),
  )

  const visibleCards = computed(() => activeCards.value.slice(0, 3))

  const overflowCount = computed(() => Math.max(0, activeCards.value.length - 3))

  const doneCards = computed(() =>
    roleCards.value.filter(c => c.status === 'done' || c.status === 'submitted'),
  )

  function updateCardStatus(id: string, status: CardStatus, statusText?: string) {
    const target = items.value.find(c => c.id === id)
    if (!target)
      return
    target.status = status
    if (statusText !== undefined)
      target.statusText = statusText
  }

  function upsertCard(card: ActionCardItem) {
    const idx = items.value.findIndex(c => c.id === card.id)
    if (idx >= 0) {
      items.value[idx] = card
    }
    else {
      items.value.unshift(card)
    }
  }

  function countActiveByRole(role: UserRole): number {
    return items.value.filter(c => c.role === role && c.status !== 'done').length
  }

  return {
    items,
    roleCards,
    activeCards,
    visibleCards,
    overflowCount,
    doneCards,
    updateCardStatus,
    upsertCard,
    countActiveByRole,
  }
})
