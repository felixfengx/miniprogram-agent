import type { ChatMessage, ChatSessionSummary, UserRole } from '@/types'
import http from '@/http/alova'

/** 获取会话列表（占位接口） */
export function fetchSessions(role: UserRole) {
  return http.Get<ChatSessionSummary[]>('/api/sessions', {
    params: { role },
  })
}

/** 获取单个会话消息历史（占位接口） */
export function fetchSessionMessages(sessionId: string) {
  return http.Get<ChatMessage[]>(`/api/sessions/${sessionId}/messages`)
}
