function readAnalyticsScript(): string | null {
  const raw = import.meta.env.VITE_ANALYTICS_SCRIPT?.trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    return url.toString()
  } catch {
    return null
  }
}

export const ANALYTICS_SCRIPT_URL = readAnalyticsScript()

export function loadAnalytics(): void {
  if (!ANALYTICS_SCRIPT_URL || typeof document === 'undefined') return
  if (document.querySelector(`script[data-statement-local-analytics="true"]`)) return

  const script = document.createElement('script')
  script.src = ANALYTICS_SCRIPT_URL
  script.defer = true
  script.dataset.statementLocalAnalytics = 'true'
  document.head.append(script)
}

export function trackEvent(name: string, detail?: Record<string, string | number | boolean>): void {
  if (!ANALYTICS_SCRIPT_URL || typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('statement-local:analytics', {
      detail: { name, ...detail },
    }),
  )
}
