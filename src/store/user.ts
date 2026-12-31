import { defineStore } from 'pinia'
import { ref } from 'vue'
import { clearAuthToken, getAuthToken, setAuthToken } from '@/http/interceptors'

export interface AccountBindings {
  driver: boolean
  deliver: boolean
  consignee: boolean
}

export const useUserStore = defineStore(
  'user',
  () => {
    const token = ref<string>(getAuthToken())
    const nickname = ref<string>('微信用户')
    const phone = ref<string>('')
    const subscribeNotify = ref<boolean>(true)
    const bindings = ref<AccountBindings>({
      driver: true,
      deliver: true,
      consignee: false,
    })

    function setLogin(payload: { token: string, nickname?: string, phone?: string }) {
      token.value = payload.token
      setAuthToken(payload.token)
      if (payload.nickname)
        nickname.value = payload.nickname
      if (payload.phone)
        phone.value = payload.phone
    }

    function logout() {
      token.value = ''
      clearAuthToken()
    }

    function toggleSubscribe(val: boolean) {
      subscribeNotify.value = val
    }

    function setBinding(key: keyof AccountBindings, bound: boolean) {
      bindings.value[key] = bound
    }

    return {
      token,
      nickname,
      phone,
      subscribeNotify,
      bindings,
      setLogin,
      logout,
      toggleSubscribe,
      setBinding,
    }
  },
  { persist: true },
)
