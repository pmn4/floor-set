/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EXERCISE_DATA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
