const STRUCTURAL_EVENTS = new Set([
  'pdf_parsed',
  'csv_export',
  'pro_modal_open',
  'pro_interest_click',
] as const)

export type StructuralAnalyticsEvent =
  | 'pdf_parsed'
  | 'csv_export'
  | 'pro_modal_open'
  | 'pro_interest_click'

function readGoatCounterCode(): string | null {
  const raw = import.meta.env.VITE_GOATCOUNTER_CODE?.trim()
  if (!raw) return null
  // GoatCounter site codes are short host labels, never full URLs.
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(raw)) return null
  return raw
}

function readCfBeaconToken(): string | null {
  const raw = import.meta.env.VITE_CF_BEACON_TOKEN?.trim()
  if (!raw) return null
  if (!/^[a-zA-Z0-9_-]+$/.test(raw)) return null
  return raw
}

export const GOATCOUNTER_CODE = readGoatCounterCode()
export const CF_BEACON_TOKEN = readCfBeaconToken()

export function analyticsConfigured(): boolean {
  return GOATCOUNTER_CODE !== null || CF_BEACON_TOKEN !== null
}

type GoatCounterApi = {
  count?: (opts: { path: string; title?: string; event?: boolean }) => void
  queue?: Array<Parameters<NonNullable<GoatCounterApi['count']>>[0]>
}

function goatcounter(): GoatCounterApi {
  const existing = (window as Window & { goatcounter?: GoatCounterApi }).goatcounter
  if (existing) return existing
  const created: GoatCounterApi = { queue: [] }
  ;(window as Window & { goatcounter?: GoatCounterApi }).goatcounter = created
  return created
}

export function loadAnalytics(): void {
  if (typeof document === 'undefined') return

  if (GOATCOUNTER_CODE && !document.querySelector('script[data-statement-local-goatcounter="true"]')) {
    goatcounter()
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://gc.zgo.at/count.js'
    script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`
    script.dataset.statementLocalGoatcounter = 'true'
    document.head.append(script)
  }

  if (CF_BEACON_TOKEN && !document.querySelector('script[data-statement-local-cfbeacon="true"]')) {
    const script = document.createElement('script')
    script.defer = true
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
    script.dataset.cfBeacon = JSON.stringify({ token: CF_BEACON_TOKEN })
    script.dataset.statementLocalCfbeacon = 'true'
    document.head.append(script)
  }
}

/**
 * Fire an anonymous structural analytics event.
 * Only allowlisted event names are accepted — never filenames, bank contents, or PII.
 */
export function trackEvent(name: string): void {
  if (!STRUCTURAL_EVENTS.has(name as StructuralAnalyticsEvent)) return
  if (!analyticsConfigured() || typeof window === 'undefined') return

  if (GOATCOUNTER_CODE) {
    const api = goatcounter()
    const payload = { path: `/${name}`, title: name, event: true as const }
    if (typeof api.count === 'function') {
      api.count(payload)
    } else {
      api.queue = api.queue ?? []
      api.queue.push(payload)
    }
  }

  window.dispatchEvent(
    new CustomEvent('statement-local:analytics', {
      detail: { name },
    }),
  )
}
