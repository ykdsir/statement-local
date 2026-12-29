export const PRO_PRICE_USD = 9
export const PRO_OFFER_LABEL = 'One-time $9 launch offer'

function readCheckoutUrl(): string | null {
  const raw = import.meta.env.VITE_PRO_CHECKOUT_URL?.trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    return url.toString()
  } catch {
    return null
  }
}

export const PRO_CHECKOUT_URL = readCheckoutUrl()

export function hasCheckoutUrl(): boolean {
  return PRO_CHECKOUT_URL !== null
}
