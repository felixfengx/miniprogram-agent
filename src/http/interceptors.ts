import type { Method } from 'alova'

export interface ApiResponse<T = unknown> {
  code: number
  message?: string
  msg?: string
  data: T
}

const TOKEN_STORAGE_KEY = 'miniprogram_agent_token'
let redirectingToLogin = false

export function getAuthToken(): string {
  try {
    return (uni.getStorageSync(TOKEN_STORAGE_KEY) as string) || ''
  }
  catch {
    return ''
  }
}

export function setAuthToken(token: string): void {
  uni.setStorageSync(TOKEN_STORAGE_KEY, token)
}

export function clearAuthToken(): void {
  uni.removeStorageSync(TOKEN_STORAGE_KEY)
}

export function redirectToLogin(): void {
  if (redirectingToLogin)
    return
  redirectingToLogin = true
  clearAuthToken()
  uni.reLaunch({
    url: '/pages/login/index',
    complete: () => {
      setTimeout(() => {
        redirectingToLogin = false
      }, 500)
    },
  })
}

export function applyRequestInterceptor(method: Method): void {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(method.config.headers as Record<string, string> | undefined),
  }

  const ignoreAuth = Boolean((method.meta as Record<string, unknown> | undefined)?.ignoreAuth)
  if (!ignoreAuth) {
    const token = getAuthToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  method.config.headers = headers
}

export function handleResponseInterceptor(
  response: UniNamespace.RequestSuccessCallbackResult,
  method: Method,
): unknown {
  const { statusCode, data: rawData, errMsg } = response
  const meta = (method.meta as Record<string, unknown> | undefined) || {}

  if (statusCode === 401) {
    redirectToLogin()
    throw new Error('登录已过期，请重新登录')
  }

  if (statusCode < 200 || statusCode >= 300) {
    const msg = `请求失败（${statusCode}）`
    if (meta.toast !== false) {
      uni.showToast({ title: msg, icon: 'none' })
    }
    throw new Error(`${msg}: ${errMsg}`)
  }

  if (rawData && typeof rawData === 'object' && 'code' in rawData) {
    const body = rawData as ApiResponse
    if (body.code === 401) {
      redirectToLogin()
      throw new Error(body.message || body.msg || '登录已过期')
    }
    if (body.code !== 0 && body.code !== 200) {
      const msg = body.message || body.msg || `业务异常（${body.code}）`
      if (meta.toast !== false) {
        uni.showToast({ title: msg, icon: 'none' })
      }
      throw new Error(msg)
    }
    return body.data
  }

  return rawData
}
