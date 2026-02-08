/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly APP_NAME: string
  readonly APPDATA?: string
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv
}
