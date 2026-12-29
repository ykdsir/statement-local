import {
  absoluteAssetUrl,
  absolutePageUrl,
  normalizeBasePath,
  normalizeSiteUrl,
  routerBasename,
  withBasePath,
} from './sitePaths.ts'

export const BASE_PATH = normalizeBasePath(import.meta.env.VITE_BASE_PATH)
export const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL)
export const ROUTER_BASENAME = routerBasename(BASE_PATH)

export function pageUrl(routePath: string): string {
  return absolutePageUrl(SITE_URL, routePath)
}

export function assetUrl(assetPath: string): string {
  return absoluteAssetUrl(SITE_URL, assetPath)
}

export function appPath(routePath: string): string {
  return withBasePath(BASE_PATH, routePath)
}
