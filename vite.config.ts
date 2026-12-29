import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function normalizeBasePath(raw?: string) {
  const value = raw?.trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

function isSafeVerificationToken(value: string) {
  return /^[\w-]+$/.test(value)
}

function siteVerificationPlugin(env: Record<string, string | undefined>): Plugin {
  return {
    name: 'site-verification-meta',
    transformIndexHtml(html) {
      const tags: string[] = []
      const gsc = env.VITE_GSC_VERIFICATION?.trim()
      const bing = env.VITE_BING_VERIFICATION?.trim()
      if (gsc && isSafeVerificationToken(gsc)) {
        tags.push(`<meta name="google-site-verification" content="${gsc}" />`)
      }
      if (bing && isSafeVerificationToken(bing)) {
        tags.push(`<meta name="msvalidate.01" content="${bing}" />`)
      }
      if (tags.length === 0) return html
      return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: normalizeBasePath(env.VITE_BASE_PATH || process.env.VITE_BASE_PATH),
    plugins: [react(), siteVerificationPlugin({ ...process.env, ...env })],
  }
})
