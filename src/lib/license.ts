const STORAGE_KEY = 'statement-local-pro'

export const PREVIEW_LICENSE_KEY = 'STMT-LOCAL-PRO-PREVIEW'

export function normalizeLicenseKey(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '')
}

export function isValidLicenseKey(value: string): boolean {
  const key = normalizeLicenseKey(value)
  if (key === PREVIEW_LICENSE_KEY) return true

  const match = /^STMT-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(key)
  if (!match) return false
  const body = `${match[1]}${match[2]}`
  const checksum = [...body].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const expected = (checksum % 36 ** 4).toString(36).toUpperCase().padStart(4, '0')
  return match[3] === expected
}

export function readStoredProUnlock(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function storeProUnlock(unlocked: boolean): void {
  try {
    if (unlocked) localStorage.setItem(STORAGE_KEY, '1')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures in private browsing.
  }
}
