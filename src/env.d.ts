/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_WX_APPID: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_SERVER_BASEURL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
