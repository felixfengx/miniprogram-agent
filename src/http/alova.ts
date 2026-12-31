import AdapterUniapp from '@alova/adapter-uniapp'
import { createAlova } from 'alova'
import { API_BASE_URL } from '@/config'
import { applyRequestInterceptor, handleResponseInterceptor } from './interceptors'

export const http = createAlova({
  baseURL: API_BASE_URL,
  ...AdapterUniapp(),
  timeout: 15_000,
  beforeRequest(method) {
    applyRequestInterceptor(method)
  },
  responded: {
    onSuccess(response, method) {
      return handleResponseInterceptor(
        response as UniNamespace.RequestSuccessCallbackResult,
        method,
      )
    },
    onError(error) {
      uni.showToast({
        title: '网络异常，请稍后重试',
        icon: 'none',
      })
      throw error
    },
  },
})

export default http
