/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_USE_MOCKS?: string;
  /** Optional address that receives Web Vitals from real visits (POST, JSON). */
  readonly VITE_VITALS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
