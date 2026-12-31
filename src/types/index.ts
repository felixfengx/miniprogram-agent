export type UserRole = 'driver' | 'deliver' | 'consignee'

export type HomeViewState = 'today' | 'chat'

export type CardPriority = 'urgent' | 'normal' | 'low'

export type CardStatus = 'pending' | 'paused' | 'submitted' | 'done'

export interface ActionCardItem {
  id: string
  role: UserRole
  tag: string
  title: string
  subtitle: string
  statusText?: string
  status: CardStatus
  priority: CardPriority
  actionLabel: string
  /** 触发动作类型：打开半屏办事面板或跳转原小程序 */
  actionType: 'sheet' | 'miniprogram' | 'chat'
  sheetName?: 'photo-check' | 'task'
  targetMiniProgram?: UserRole
  targetPath?: string
  extraData?: Record<string, unknown>
}

export interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  content: string
  createdAt: number
  streaming?: boolean
  /** 关联的内联办事小卡（点击打开半屏办事面板） */
  inlineCard?: ActionCardItem
  /** 语音临时文件路径（待接入 ASR） */
  voiceTempFilePath?: string
  voiceDurationMs?: number
}

export interface ChatSessionSummary {
  id: string
  title: string
  role: UserRole
  updatedAt: number
  preview: string
}

export type FlowStatus = 'running' | 'paused'

export interface ActiveFlow {
  id: string
  title: string
  step: number
  total: number
  status: FlowStatus
  sheetName: 'photo-check' | 'task'
  cardId?: string
  payload?: Record<string, unknown>
}
