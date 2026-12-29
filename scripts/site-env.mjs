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

export function readSiteEnv(env = process.env) {
  return {
    basePath: normalizeBasePath(env.VITE_BASE_PATH),
    siteUrl: normalizeSiteUrl(env.VITE_SITE_URL),
  }
}
