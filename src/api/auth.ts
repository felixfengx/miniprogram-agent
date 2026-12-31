import http from '@/http/alova'

export interface LoginResult {
  token: string
  userId: string
  nickname: string
  phone?: string
}

/** 微信授权登录（占位接口） */
export function loginByWechatCode(code: string) {
  return http.Post<LoginResult>(
    '/api/auth/wx-login',
    { code },
    { meta: { ignoreAuth: true } },
  )
}

/** 获取当前用户信息（占位接口） */
export function fetchCurrentUser() {
  return http.Get<LoginResult>('/api/auth/me')
}
