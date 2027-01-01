import type { ActionCardItem, CardStatus } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useRoleStore } from './role'

const INITIAL_MOCK_CARDS: ActionCardItem[] = [
  {
    id: 'drv-1',
    role: 'driver',
    tag: '签收预检',
    title: '运单 3101 签收单模糊需补传',
    status: 'pending',
    actionLabel: '重拍',
    actionType: 'sheet',
    sheetName: 'photo-check',
  },
  {
    id: 'drv-2',
    role: 'driver',
    tag: '今日提货',
    title: '昆山厂排队 12 辆，建议 9:30 前到',
    status: 'pending',
    actionLabel: '取号',
    actionType: 'miniprogram',
    targetMiniProgram: 'driver',
    targetPath: 'pages/queue/index',
    extraData: { waybillNo: 'YD2026123108' },
  },
  {
    id: 'drv-3',
    role: 'driver',
    tag: '回程货源',
    title: '苏州→合肥返程有 2 个货源',
    status: 'pending',
    actionLabel: '报价',
    actionType: 'miniprogram',
    targetMiniProgram: 'driver',
    targetPath: 'pages/goods/list',
  },
  {
    id: 'del-1',
    role: 'deliver',
    tag: '卸车预检',
    title: '配送单 3102 还差卸车照片',
    status: 'pending',
    actionLabel: '补传',
    actionType: 'sheet',
    sheetName: 'photo-check',
  },
  {
    id: 'del-2',
    role: 'deliver',
    tag: '待配送',
    title: '今天还有 2 单需要扫码配送',
    status: 'pending',
    actionLabel: '扫码',
    actionType: 'miniprogram',
    targetMiniProgram: 'deliver',
  },
  {
    id: 'del-3',
    role: 'deliver',
    tag: '确认送达',
    title: '配送单 3103 等待确认送达',
    status: 'pending',
    actionLabel: '送达',
    actionType: 'miniprogram',
    targetMiniProgram: 'deliver',
    extraData: { deliveryNo: 'PS2026123103' },
  },
  {
    id: 'con-1',
    role: 'consignee',
    tag: '即将到货',
    title: '2 单润滑油预计 15 分钟后到达',
    status: 'pending',
    actionLabel: '收货',
    actionType: 'miniprogram',
    targetMiniProgram: 'consignee',
    targetPath: 'pages/receive/batch',
  },
  {
    id: 'con-2',
    role: 'consignee',
    tag: '物流查询',
    title: '运单 2908 正在运输途中',
    status: 'pending',
    actionLabel: '查询',
    actionType: 'chat',
  },
  {
    id: 'con-3',
    role: 'consignee',
    tag: '异常反馈',
    title: '运单 2903 破损可拍照反馈',
    status: 'pending',
    actionLabel: '反馈',
    actionType: 'sheet',
    sheetName: 'photo-check',
  },
]

export const useCardsStore = defineStore('cards', () => {
  const items = ref<ActionCardItem[]>(INITIAL_MOCK_CARDS.map(card => ({ ...card })))
  const roleStore = useRoleStore()

  const roleCards = computed(() =>
    items.value.filter(card => card.role === roleStore.currentRole),
  )

  function updateCardStatus(id: string, status: CardStatus) {
    const target = items.value.find(card => card.id === id)
    if (target)
      target.status = status
  }

  function upsertCard(card: ActionCardItem) {
    const idx = items.value.findIndex(item => item.id === card.id)
    if (idx >= 0)
      items.value[idx] = card
    else
      items.value.push(card)
  }

  return {
    items,
    roleCards,
    updateCardStatus,
    upsertCard,
  }
})
