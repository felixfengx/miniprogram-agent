import type { AgentEvent } from './protocol'
import { AGENT_EVENT_TYPES } from './protocol'

/**
 * 增量 UTF-8 解码器（微信小程序无原生 TextDecoder）
 * 保留跨分片截断的多字节 UTF-8 序列，直到后续分片补齐。
 */
export class Utf8StreamDecoder {
  private pending: number[] = []

  decode(input: ArrayBuffer | Uint8Array): string {
    const incoming = input instanceof Uint8Array ? input : new Uint8Array(input)
    if (incoming.length === 0)
      return ''

    const bytes = this.pending.length > 0
      ? this.concatPending(incoming)
      : incoming

    let result = ''
    let i = 0
    const len = bytes.length

    while (i < len) {
      const b0 = bytes[i]

      // 1-byte ASCII: 0xxxxxxx
      if (b0 < 0x80) {
        result += String.fromCharCode(b0)
        i += 1
        continue
      }

      // 2-byte sequence: 110xxxxx 10xxxxxx
      if ((b0 & 0xE0) === 0xC0) {
        if (i + 1 >= len) {
          this.pending = Array.from(bytes.subarray(i))
          break
        }
        const b1 = bytes[i + 1]
        if ((b1 & 0xC0) !== 0x80) {
          result += '\uFFFD'
          i += 1
          continue
        }
        const cp = ((b0 & 0x1F) << 6) | (b1 & 0x3F)
        result += cp >= 0x80 ? String.fromCharCode(cp) : '\uFFFD'
        i += 2
        continue
      }

      // 3-byte sequence: 1110xxxx 10xxxxxx 10xxxxxx
      if ((b0 & 0xF0) === 0xE0) {
        if (i + 2 >= len) {
          this.pending = Array.from(bytes.subarray(i))
          break
        }
        const b1 = bytes[i + 1]
        const b2 = bytes[i + 2]
        if ((b1 & 0xC0) !== 0x80 || (b2 & 0xC0) !== 0x80) {
          result += '\uFFFD'
          i += 1
          continue
        }
        const cp = ((b0 & 0x0F) << 12) | ((b1 & 0x3F) << 6) | (b2 & 0x3F)
        result += (cp >= 0x800 && (cp < 0xD800 || cp > 0xDFFF))
          ? String.fromCharCode(cp)
          : '\uFFFD'
        i += 3
        continue
      }

      // 4-byte sequence: 11110xxx 10xxxxxx 10xxxxxx 10xxxxxx
      if ((b0 & 0xF8) === 0xF0) {
        if (i + 3 >= len) {
          this.pending = Array.from(bytes.subarray(i))
          break
        }
        const b1 = bytes[i + 1]
        const b2 = bytes[i + 2]
        const b3 = bytes[i + 3]
        if ((b1 & 0xC0) !== 0x80 || (b2 & 0xC0) !== 0x80 || (b3 & 0xC0) !== 0x80) {
          result += '\uFFFD'
          i += 1
          continue
        }
        const cp = ((b0 & 0x07) << 18) | ((b1 & 0x3F) << 12) | ((b2 & 0x3F) << 6) | (b3 & 0x3F)
        if (cp >= 0x10000 && cp <= 0x10FFFF) {
          result += String.fromCodePoint(cp)
        }
        else {
          result += '\uFFFD'
        }
        i += 4
        continue
      }

      // Invalid leading byte
      result += '\uFFFD'
      i += 1
    }

    return result
  }

  flush(): string {
    if (this.pending.length === 0)
      return ''
    this.pending = []
    return '\uFFFD'
  }

  reset(): void {
    this.pending = []
  }

  private concatPending(incoming: Uint8Array): Uint8Array {
    const merged = new Uint8Array(this.pending.length + incoming.length)
    merged.set(this.pending, 0)
    merged.set(incoming, this.pending.length)
    this.pending = []
    return merged
  }
}

export interface SseRawEvent {
  event: string
  data: string
  id?: string
  retry?: number
  isDone: boolean
}

/**
 * 纯函数式、可单测的 SSE（Server-Sent Events）增量解析器。
 * 遵循 WHATWG EventSource 规范：
 * - 缓冲跨 chunk 的不完整行
 * - 支持 CRLF / LF / CR 行结束符
 * - 支持 event / data / id / retry 字段，忽略冒号注释行
 * - 支持多行 data（按 \n 拼接）
 * - 识别 [DONE] 终止标记与 done 事件
 */
export class SseParser {
  private readonly utf8 = new Utf8StreamDecoder()
  private lineBuffer = ''
  private eventType = ''
  private dataLines: string[] = []
  private lastEventId: string | undefined
  private retryMs: number | undefined
  private sawTrailingCR = false

  feed(chunk: ArrayBuffer | Uint8Array | string): SseRawEvent[] {
    const text = typeof chunk === 'string' ? chunk : this.utf8.decode(chunk)
    if (!text)
      return []
    return this.consumeText(text)
  }

  flush(): SseRawEvent[] {
    const events: SseRawEvent[] = []
    const tail = this.utf8.flush()
    if (tail) {
      events.push(...this.consumeText(tail))
    }
    if (this.lineBuffer.length > 0) {
      this.processLine(this.lineBuffer, events)
      this.lineBuffer = ''
    }
    const last = this.dispatchEvent()
    if (last)
      events.push(last)
    return events
  }

  reset(): void {
    this.utf8.reset()
    this.lineBuffer = ''
    this.eventType = ''
    this.dataLines = []
    this.lastEventId = undefined
    this.retryMs = undefined
    this.sawTrailingCR = false
  }

  private consumeText(text: string): SseRawEvent[] {
    const events: SseRawEvent[] = []
    let start = 0
    let i = 0

    if (this.sawTrailingCR) {
      this.sawTrailingCR = false
      if (text.charCodeAt(0) === 10) {
        start = 1
        i = 1
      }
    }

    while (i < text.length) {
      const code = text.charCodeAt(i)
      if (code === 13 || code === 10) {
        const line = this.lineBuffer + text.slice(start, i)
        this.lineBuffer = ''
        this.processLine(line, events)

        if (code === 13) {
          if (i + 1 < text.length) {
            if (text.charCodeAt(i + 1) === 10)
              i += 1
          }
          else {
            this.sawTrailingCR = true
          }
        }
        start = i + 1
      }
      i += 1
    }

    if (start < text.length) {
      this.lineBuffer += text.slice(start)
    }

    return events
  }

  private processLine(line: string, out: SseRawEvent[]): void {
    if (line === '') {
      const evt = this.dispatchEvent()
      if (evt)
        out.push(evt)
      return
    }

    if (line.charCodeAt(0) === 58) {
      return
    }

    const colonIdx = line.indexOf(':')
    let field: string
    let value: string
    if (colonIdx === -1) {
      field = line
      value = ''
    }
    else {
      field = line.slice(0, colonIdx)
      value = line.slice(colonIdx + 1)
      if (value.charCodeAt(0) === 32) {
        value = value.slice(1)
      }
    }

    switch (field) {
      case 'event':
        this.eventType = value
        break
      case 'data':
        this.dataLines.push(value)
        break
      case 'id':
        if (!value.includes('\0'))
          this.lastEventId = value
        break
      case 'retry':
        if (/^\d+$/.test(value))
          this.retryMs = Number.parseInt(value, 10)
        break
      default:
        break
    }
  }

  private dispatchEvent(): SseRawEvent | null {
    if (this.dataLines.length === 0 && !this.eventType) {
      return null
    }

    const data = this.dataLines.join('\n')
    const event = this.eventType || 'message'
    const isDone = data.trim() === '[DONE]' || event === 'done'

    const result: SseRawEvent = {
      event,
      data,
      id: this.lastEventId,
      retry: this.retryMs,
      isDone,
    }

    this.eventType = ''
    this.dataLines = []
    this.retryMs = undefined

    return result
  }
}

export function parseAgentEvent(raw: SseRawEvent): AgentEvent | null {
  if (raw.data.trim() === '[DONE]') {
    return { type: 'done' }
  }

  if (!raw.data) {
    if (raw.event === 'done')
      return { type: 'done' }
    return null
  }

  try {
    const parsed = JSON.parse(raw.data) as Record<string, unknown>
    const eventType = typeof parsed.type === 'string' ? parsed.type : raw.event
    if (AGENT_EVENT_TYPES.has(eventType)) {
      return { ...parsed, type: eventType } as AgentEvent
    }
    return null
  }
  catch {
    if (raw.event === 'message' || raw.event === 'text_delta') {
      return { type: 'text_delta', delta: raw.data }
    }
    return {
      type: 'error',
      code: 'SSE_PARSE_ERROR',
      message: '流式数据解析失败',
    }
  }
}
