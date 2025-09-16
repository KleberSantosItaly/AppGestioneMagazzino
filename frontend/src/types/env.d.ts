/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MSAL_CLIENT_ID: string
  readonly VITE_MSAL_TENANT_ID: string
  readonly VITE_MSAL_REDIRECT_URI: string
  readonly VITE_BC_ENVIRONMENT: string
  readonly VITE_BC_COMPANY: string
  readonly VITE_BC_API_BASE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
