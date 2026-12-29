/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SENSITIVE = {
  filename: 'chase-real-****4521-jan2026.pdf',
  account: '****4521',
  merchant: 'POS DEBIT STARBUCKS #1842',
  amount: '3200.00',
}

async function loadAnalyticsModule(env: Record<string, string | undefined> = {}) {
  vi.resetModules()
  vi.unstubAllEnvs()
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) vi.stubEnv(key, '')
    else vi.stubEnv(key, value)
  }
  if (!('VITE_GOATCOUNTER_CODE' in env)) vi.stubEnv('VITE_GOATCOUNTER_CODE', '')
  if (!('VITE_CF_BEACON_TOKEN' in env)) vi.stubEnv('VITE_CF_BEACON_TOKEN', '')
  return import('./analytics')
}

describe('analytics', () => {
  beforeEach(() => {
    document.head.innerHTML = ''
    document.body.innerHTML = ''
    Reflect.deleteProperty(window, 'goatcounter')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
    document.head.innerHTML = ''
  })

  it('treats trackEvent as a safe no-op when analytics are unconfigured', async () => {
    const { trackEvent, analyticsConfigured, loadAnalytics } = await loadAnalyticsModule({})
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')

    expect(analyticsConfigured()).toBe(false)
    loadAnalytics()
    trackEvent('pdf_parsed')
    trackEvent('csv_export')

    expect(document.querySelectorAll('script').length).toBe(0)
    expect(dispatchSpy).not.toHaveBeenCalled()
  })

  it('only accepts anonymous structural event names', async () => {
    const count = vi.fn()
    ;(window as Window & { goatcounter?: { count: typeof count } }).goatcounter = { count }

    const { trackEvent } = await loadAnalyticsModule({ VITE_GOATCOUNTER_CODE: 'statementlocal' })

    trackEvent('pdf_parsed')
    trackEvent('csv_export')
    trackEvent('pro_modal_open')
    trackEvent('pro_interest_click')
    trackEvent('custom_leak')
    // Intentional misuse: extra args must be ignored and never forwarded.
    ;(trackEvent as (name: string, detail?: Record<string, string>) => void)('pdf_parsed', {
      filename: SENSITIVE.filename,
      account: SENSITIVE.account,
      merchant: SENSITIVE.merchant,
      amount: SENSITIVE.amount,
    })

    expect(count).toHaveBeenCalledTimes(5)
    for (const call of count.mock.calls) {
      const payload = JSON.stringify(call[0])
      expect(payload).not.toContain(SENSITIVE.filename)
      expect(payload).not.toContain(SENSITIVE.account)
      expect(payload).not.toContain(SENSITIVE.merchant)
      expect(payload).not.toContain(SENSITIVE.amount)
      expect(call[0]).toMatchObject({ event: true })
      expect(typeof call[0].path).toBe('string')
    }
  })

  it('loads GoatCounter when VITE_GOATCOUNTER_CODE is set', async () => {
    const { loadAnalytics, analyticsConfigured } = await loadAnalyticsModule({
      VITE_GOATCOUNTER_CODE: 'statementlocal',
    })

    expect(analyticsConfigured()).toBe(true)
    loadAnalytics()

    const script = document.querySelector('script[data-goatcounter]')
    expect(script).not.toBeNull()
    expect(script?.getAttribute('data-goatcounter')).toBe('https://statementlocal.goatcounter.com/count')
    expect(script?.getAttribute('src')).toContain('gc.zgo.at/count.js')
  })

  it('loads Cloudflare Web Analytics when VITE_CF_BEACON_TOKEN is set', async () => {
    const { loadAnalytics, analyticsConfigured } = await loadAnalyticsModule({
      VITE_CF_BEACON_TOKEN: 'cf_token_abc123',
    })

    expect(analyticsConfigured()).toBe(true)
    loadAnalytics()

    const script = document.querySelector('script[data-cf-beacon]')
    expect(script).not.toBeNull()
    expect(script?.getAttribute('src')).toContain('cloudflareinsights.com/beacon.min.js')
    expect(script?.getAttribute('data-cf-beacon')).toContain('cf_token_abc123')
  })

  it('rejects malformed analytics codes', async () => {
    const { analyticsConfigured, loadAnalytics } = await loadAnalyticsModule({
      VITE_GOATCOUNTER_CODE: 'https://evil.example/count',
      VITE_CF_BEACON_TOKEN: '{"token":"x"}',
    })

    expect(analyticsConfigured()).toBe(false)
    loadAnalytics()
    expect(document.querySelectorAll('script').length).toBe(0)
  })
})
