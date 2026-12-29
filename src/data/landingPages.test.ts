import { describe, expect, it } from 'vitest'
import { getSeoPages, getSitemapPaths, LANDING_PAGES } from './landingPages'

const REQUIRED_PATHS = [
  '/banks/chase-statement-to-csv',
  '/banks/bank-of-america-statement-to-csv',
  '/banks/wells-fargo-statement-to-csv',
  '/banks/citibank-statement-to-csv',
  '/banks/capital-one-statement-to-csv',
  '/banks/amex-statement-to-csv',
  '/convert/bank-statement-pdf-to-excel',
  '/convert/bank-statement-pdf-to-quickbooks-csv',
]

describe('landing page config', () => {
  it('includes the eight launch landing pages with unique SEO fields', () => {
    expect(LANDING_PAGES).toHaveLength(8)
    expect(LANDING_PAGES.map((page) => page.path)).toEqual(REQUIRED_PATHS)

    const titles = LANDING_PAGES.map((page) => page.title)
    const descriptions = LANDING_PAGES.map((page) => page.description)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)

    for (const page of LANDING_PAGES) {
      expect(page.title.length).toBeGreaterThan(20)
      expect(page.description.length).toBeGreaterThan(40)
      expect(page.faq.length).toBeGreaterThan(0)
      expect(page.steps.length).toBeGreaterThan(0)
      expect(page.notes.length).toBeGreaterThan(0)
    }
  })

  it('keeps sitemap paths aligned with the home page and every landing page', () => {
    expect(getSitemapPaths()).toEqual(['/', ...REQUIRED_PATHS])
    expect(getSeoPages()).toHaveLength(9)
  })
})
