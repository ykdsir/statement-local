const MONEY_PATTERN =
  /^\(?-?\$?\s*-?\d{1,3}(?:,\d{3})*(?:\.\d{2})\)?-?$|^\(?-?\$?\s*-?\d+\.\d{2}\)?-?$/

export function roundCents(value: number): number {
  return Math.round(value * 100) / 100
}

export function formatMoney(value: number | null): string {
  if (value === null || Number.isNaN(value)) return ''
  return roundCents(value).toFixed(2)
}

export function parseMoney(raw: string): number | null {
  const text = raw.trim()
  if (!text || !MONEY_PATTERN.test(text.replace(/\s+/g, ''))) {
    const compact = text.replace(/\s+/g, '')
    if (!MONEY_PATTERN.test(compact) && !/^\$?-?\d{1,3}(?:,\d{3})+(?:\.\d{2})?$/.test(compact)) {
      return null
    }
  }

  const negative =
    /^\(.*\)$/.test(text) ||
    text.startsWith('-') ||
    text.endsWith('-') ||
    text.includes('-$') ||
    text.includes('- $')

  const digits = text.replace(/[^0-9.]/g, '')
  if (!digits || digits === '.') return null
  const amount = Number(digits)
  if (!Number.isFinite(amount)) return null
  return roundCents(negative ? -Math.abs(amount) : amount)
}

export function looksLikeMoney(raw: string): boolean {
  return parseMoney(raw) !== null
}
