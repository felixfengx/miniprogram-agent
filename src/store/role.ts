import type { UserRole } from '@/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { MINI_PROGRAMS } from '@/config'

export const useRoleStore = defineStore(
  'role',
  () => {
    const currentRole = ref<UserRole>('driver')

    const roleConfig = computed(() => MINI_PROGRAMS[currentRole.value])

    function setRole(role: UserRole) {
      currentRole.value = role
    }

    return {
      currentRole,
      roleConfig,
      setRole,
    }
  },
  { persist: true },
)
