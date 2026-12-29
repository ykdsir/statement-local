import { describe, expect, it } from 'vitest'
import {
  absoluteAssetUrl,
  absolutePageUrl,
  normalizeBasePath,
  normalizeSiteUrl,
  routerBasename,
  withBasePath,
} from './sitePaths'

describe('site path helpers', () => {
  it('defaults to root hosting and the Grok Build site URL', () => {
    expect(normalizeBasePath(undefined)).toBe('/')
    expect(normalizeSiteUrl(undefined)).toBe('https://statement-local.apps.grok.bot')
    expect(absolutePageUrl('https://statement-local.apps.grok.bot', '/')).toBe(
      'https://statement-local.apps.grok.bot/',
    )
  })

  it('builds GitHub Pages project-site URLs without duplicating the repo path', () => {
    expect(normalizeBasePath('/statement-local')).toBe('/statement-local/')
    expect(routerBasename('/statement-local/')).toBe('/statement-local')
    expect(withBasePath('/statement-local/', '/banks/chase-statement-to-csv')).toBe(
      '/statement-local/banks/chase-statement-to-csv',
    )
    expect(absolutePageUrl('https://ykdsir.github.io/statement-local', '/banks/chase-statement-to-csv')).toBe(
      'https://ykdsir.github.io/statement-local/banks/chase-statement-to-csv',
    )
    expect(absoluteAssetUrl('https://ykdsir.github.io/statement-local', 'og.jpg')).toBe(
      'https://ykdsir.github.io/statement-local/og.jpg',
    )
  })
})
