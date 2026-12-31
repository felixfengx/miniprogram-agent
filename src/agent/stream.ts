import type {
  ActionCardEvent,
  AgentEvent,
  DoneEvent,
  ErrorEvent,
  HitlRequestEvent,
  TextDeltaEvent,
  ToolCallEvent,
  ToolResultEvent,
  UiActionEvent,
} from './protocol'
import { API_BASE_URL } from '@/config'
import { parseAgentEvent, SseParser } from './sse-parser'

export interface StreamChatOptions {
  url?: string
  body: Record<string, unknown>
  headers?: Record<string, string>
  timeoutMs?: number
  token?: string
  onEvent?: (event: AgentEvent) => void
  onTextDelta?: (event: TextDeltaEvent) => void
  onToolCall?: (event: ToolCallEvent) => void
  onToolResult?: (event: ToolResultEvent) => void
  onActionCard?: (event: ActionCardEvent) => void
  onUiAction?: (event: UiActionEvent) => void
  onHitlRequest?: (event: HitlRequestEvent) => void
  onDone?: (event: DoneEvent) => void
  onError?: (error: ErrorEvent) => void
}

export interface StreamChatController {
  abort: () => void
}

interface ChunkedRequestTask extends UniApp.RequestTask {
  onChunkReceived?: (cb: (res: { data: ArrayBuffer }) => void) => void
  offChunkReceived?: (cb?: (res: { data: ArrayBuffer }) => void) => void
}

function resolveUrl(url: string): string {
  if (/^https?:\/\//.test(url))
    return url
  const base = API_BASE_URL.replace(/\/+$/, '')
  const path = url.startsWith('/') ? url : `/${url}`
  return base + path
}

/**
 * 基于小程序 uni.request(enableChunked) 的 Agent SSE 流式对话客户端。
 * 返回带 abort() 的控制器，负责超时控制、分片解码、事件分发与任务清理。
 */
export function streamChat(options: StreamChatOptions): StreamChatController {
  const {
    url = '/api/agent/chat/stream',
    body,
    headers = {},
    timeoutMs = 60_000,
    token,
  } = options

  const parser = new SseParser()
  let finished = false
  let aborted = false
  let timer: ReturnType<typeof setTimeout> | null = null
  let task: ChunkedRequestTask | null = null
  let chunkListener: ((res: { data: ArrayBuffer }) => void) | null = null

  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  const cleanupTask = (shouldAbort: boolean) => {
    clearTimer()
    if (task) {
      if (chunkListener)
        task.offChunkReceived?.(chunkListener)
      if (shouldAbort) {
        try {
          task.abort()
        }
        catch {
          // 忽略已关闭任务的 abort 异常
        }
      }
      task = null
    }
  }

  const dispatch = (evt: AgentEvent) => {
    if (finished || aborted)
      return

    options.onEvent?.(evt)

    switch (evt.type) {
      case 'text_delta':
        options.onTextDelta?.(evt)
        break
      case 'tool_call':
        options.onToolCall?.(evt)
        break
      case 'tool_result':
        options.onToolResult?.(evt)
        break
      case 'action_card':
        options.onActionCard?.(evt)
        break
      case 'ui_action':
        options.onUiAction?.(evt)
        break
      case 'hitl_request':
        options.onHitlRequest?.(evt)
        break
      case 'done':
        finished = true
        cleanupTask(false)
        options.onDone?.(evt)
        break
      case 'error':
        finished = true
        cleanupTask(false)
        options.onError?.(evt)
        break
    }
  }

  const emitError = (code: string, message: string) => {
    if (finished || aborted)
      return
    dispatch({ type: 'error', code, message })
  }

  const handleChunk = (res: { data: ArrayBuffer }) => {
    if (finished || aborted || !res?.data)
      return
    const rawEvents = parser.feed(res.data)
    for (const raw of rawEvents) {
      const evt = parseAgentEvent(raw)
      if (evt)
        dispatch(evt)
    }
  }

  const reqHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
    ...headers,
  }
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`
  }

  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      if (!finished && !aborted) {
        cleanupTask(true)
        emitError('STREAM_TIMEOUT', '对话响应超时，请重试')
      }
    }, timeoutMs)
  }

  task = uni.request({
    url: resolveUrl(url),
    method: 'POST',
    data: body,
    header: reqHeaders,
    timeout: timeoutMs,
    enableChunked: true,
    responseType: 'arraybuffer',
    success: (res) => {
      if (finished || aborted)
        return

      if (res.statusCode < 200 || res.statusCode >= 300) {
        cleanupTask(false)
        emitError(`HTTP_${res.statusCode}`, `请求失败（${res.statusCode}）`)
        return
      }

      const remaining = parser.flush()
      for (const raw of remaining) {
        const evt = parseAgentEvent(raw)
        if (evt)
          dispatch(evt)
      }

      if (!finished && !aborted) {
        dispatch({ type: 'done' })
      }
    },
    fail: (err) => {
      if (aborted || finished)
        return
      cleanupTask(false)
      emitError('NETWORK_ERROR', err.errMsg || '网络连接失败，请稍后重试')
    },
  }) as ChunkedRequestTask

  chunkListener = handleChunk
  task.onChunkReceived?.(handleChunk)

  return {
    abort() {
      if (aborted || finished)
        return
      aborted = true
      cleanupTask(true)
    },
  }
}
