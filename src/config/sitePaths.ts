export const DEFAULT_BASE_PATH = '/'
export const DEFAULT_SITE_URL = 'https://statement-local.apps.grok.bot'

export function normalizeBasePath(raw?: string | null): string {
  const value = raw?.trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

export function normalizeSiteUrl(raw?: string | null): string {
  const value = raw?.trim()
  if (!value) return DEFAULT_SITE_URL
  return value.replace(/\/+$/, '')
}

export function routerBasename(basePath: string): string {
  return basePath === '/' ? '/' : basePath.replace(/\/$/, '')
}

export function withBasePath(basePath: string, routePath: string): string {
  const base = normalizeBasePath(basePath)
  if (routePath === '/' || routePath === '') return base
  const suffix = routePath.startsWith('/') ? routePath.slice(1) : routePath
  return `${base}${suffix}`
}

export function absolutePageUrl(siteUrl: string, routePath: string): string {
  const origin = normalizeSiteUrl(siteUrl)
  if (routePath === '/' || routePath === '') return `${origin}/`
  const suffix = routePath.startsWith('/') ? routePath : `/${routePath}`
  return `${origin}${suffix}`
}

export function absoluteAssetUrl(siteUrl: string, assetPath: string): string {
  const origin = normalizeSiteUrl(siteUrl)
  const suffix = assetPath.replace(/^\//, '')
  return `${origin}/${suffix}`
}
