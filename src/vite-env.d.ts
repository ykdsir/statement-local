/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PRO_CHECKOUT_URL?: string
  readonly VITE_GOATCOUNTER_CODE?: string
  readonly VITE_CF_BEACON_TOKEN?: string
  readonly VITE_GSC_VERIFICATION?: string
  readonly VITE_BING_VERIFICATION?: string
  readonly VITE_BASE_PATH?: string
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'pdfjs-dist/legacy/build/pdf.mjs' {
  export * from 'pdfjs-dist'
}

declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' {
  const src: string
  export default src
}
