import type { UserRole } from '@/types'

export const API_BASE_URL: string
  = import.meta.env.VITE_API_BASE_URL
    || import.meta.env.VITE_SERVER_BASEURL
    || 'http://127.0.0.1:8765'

export interface MiniProgramConfig {
  key: UserRole
  name: string
  appId: string
  roleLabel: string
  roleDesc: string
}

export const MINI_PROGRAMS: Record<UserRole, MiniProgramConfig> = {
  driver: {
    key: 'driver',
    name: '司机端',
    appId: 'wxa39db1f47f22cd75',
    roleLabel: '司机',
    roleDesc: '提货排队、拍照预检、签收与回程货',
  },
  deliver: {
    key: 'deliver',
    name: '送达宝',
    appId: 'wx22c894997bdd880e',
    roleLabel: '送达宝',
    roleDesc: '扫码查单、补齐配送材料与确认送达',
  },
  consignee: {
    key: 'consignee',
    name: '收货人',
    appId: 'wx4e8ea443f2d44d58',
    roleLabel: '收货人',
    roleDesc: '到货提醒、一键批量收货与拍照报异常',
  },
}

export const ROLE_OPTIONS: MiniProgramConfig[] = [
  MINI_PROGRAMS.driver,
  MINI_PROGRAMS.deliver,
  MINI_PROGRAMS.consignee,
]
