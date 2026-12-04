/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the API (gateway). Default "/api"; see src/app/config.ts and docs/runbooks/vercel.md. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
