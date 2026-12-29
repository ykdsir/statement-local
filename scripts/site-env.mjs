export function normalizeBasePath(raw) {
  const value = raw?.trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

export function normalizeSiteUrl(raw) {
  const value = raw?.trim()
  if (!value) return 'https://statement-local.apps.grok.bot'
  return value.replace(/\/+$/, '')
}

export function absolutePageUrl(siteUrl, routePath) {
  const origin = normalizeSiteUrl(siteUrl)
  if (!routePath || routePath === '/') return `${origin}/`
  const suffix = routePath.startsWith('/') ? routePath : `/${routePath}`
  return `${origin}${suffix}`
}

export function absoluteAssetUrl(siteUrl, assetPath) {
  const origin = normalizeSiteUrl(siteUrl)
  return `${origin}/${assetPath.replace(/^\//, '')}`
}

/** Public Google Search Console token for ykdsir.github.io/statement-local. Overridable via VITE_GSC_VERIFICATION. */
export const DEFAULT_GSC_VERIFICATION = 'zE2LG1yzop1HW6M3qrm9wFV4Q-SemKO-MINFm3jwe00'

export function isSafeVerificationToken(value) {
  return typeof value === 'string' && /^[\w-]+$/.test(value.trim())
}

export function readVerificationEnv(env = process.env) {
  const gscRaw = env.VITE_GSC_VERIFICATION?.trim()
  const gsc = gscRaw || DEFAULT_GSC_VERIFICATION
  const bing = env.VITE_BING_VERIFICATION?.trim()
  return {
    gscVerification: isSafeVerificationToken(gsc) ? gsc : null,
    bingVerification: bing && isSafeVerificationToken(bing) ? bing : null,
  }
}

export function readSiteEnv(env = process.env) {
  return {
    basePath: normalizeBasePath(env.VITE_BASE_PATH),
    siteUrl: normalizeSiteUrl(env.VITE_SITE_URL),
    ...readVerificationEnv(env),
  }
}
