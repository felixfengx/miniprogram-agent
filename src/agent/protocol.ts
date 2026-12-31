import type { ActionCardItem } from '@/types'

export type UiActionPayload
  = | {
    action: 'navigateTo'
    url: string
    prefill?: Record<string, unknown>
  }
  | {
    action: 'navigateToMiniProgram'
    appId: string
    path?: string
    extraData?: Record<string, unknown>
  }

export interface TextDeltaEvent {
  type: 'text_delta'
  delta: string
}

export interface ToolCallEvent {
  type: 'tool_call'
  id: string
  name: string
  arguments?: Record<string, unknown>
}

export interface ToolResultEvent {
  type: 'tool_result'
  id: string
  name: string
  result?: unknown
  ok: boolean
}

export interface ActionCardEvent {
  type: 'action_card'
  card: ActionCardItem
}

export interface UiActionEvent {
  type: 'ui_action'
  payload: UiActionPayload
}

export interface HitlRequestEvent {
  type: 'hitl_request'
  id: string
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  payload?: Record<string, unknown>
}

export interface DoneEvent {
  type: 'done'
  sessionId?: string
  messageId?: string
}

export interface ErrorEvent {
  type: 'error'
  code?: string
  message: string
}

export type AgentEvent
  = | TextDeltaEvent
    | ToolCallEvent
    | ToolResultEvent
    | ActionCardEvent
    | UiActionEvent
    | HitlRequestEvent
    | DoneEvent
    | ErrorEvent

export type AgentEventType = AgentEvent['type']

export const AGENT_EVENT_TYPES: ReadonlySet<string> = new Set<AgentEventType>([
  'text_delta',
  'tool_call',
  'tool_result',
  'action_card',
  'ui_action',
  'hitl_request',
  'done',
  'error',
])
