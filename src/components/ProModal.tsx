import { useEffect, useState, type FormEvent } from 'react'
import { trackEvent } from '../config/analytics'
import { hasCheckoutUrl, PRO_CHECKOUT_URL, PRO_OFFER_LABEL, PRO_PRICE_USD } from '../config/pricing'
import { PREVIEW_LICENSE_KEY, isValidLicenseKey } from '../lib/license'
import { PRO_WAITLIST_URL } from '../lib/diagnostic'

interface ProModalProps {
  open: boolean
  reason: string
  onClose: () => void
  onUnlock: () => void
}

export function ProModal({ open, reason, onClose, onUnlock }: ProModalProps) {
  const [key, setKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const checkoutReady = hasCheckoutUrl()

  useEffect(() => {
    if (open) trackEvent('pro_modal_open')
  }, [open])

  if (!open) return null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isValidLicenseKey(key)) {
      setError('That license key is not valid. Check the key and try again.')
      return
    }
    setError(null)
    onUnlock()
  }

  function openCheckout() {
    if (!PRO_CHECKOUT_URL) return
    window.location.assign(PRO_CHECKOUT_URL)
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pro-title"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="eyebrow">Pro</p>
        <h2 id="pro-title">Unlock batch merge and Excel export</h2>
        <p>{reason}</p>
        <p>
          {PRO_OFFER_LABEL}
          {checkoutReady
            ? ` — $${PRO_PRICE_USD} one-time. Checkout opens on the payment provider’s page. This app never asks for card numbers.`
            : ' — checkout link pending setup. This preview does not collect payment details or card numbers.'}
        </p>
        {checkoutReady ? (
          <div className="modal-actions">
            <button type="button" className="button" onClick={openCheckout}>
              Buy Pro for ${PRO_PRICE_USD}
            </button>
            <button type="button" className="button secondary" onClick={onClose}>
              Keep using Free
            </button>
          </div>
        ) : (
          <div className="modal-actions">
            <a
              className="button"
              href={PRO_WAITLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('pro_interest_click')}
            >
              Request ${PRO_PRICE_USD} Pro Early Access
            </a>
            <button type="button" className="button secondary" onClick={onClose}>
              Keep using Free
            </button>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label htmlFor="license-key">License key</label>
          <input
            id="license-key"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder="STMT-XXXX-XXXX-XXXX"
            autoComplete="off"
          />
          {error ? <p className="form-error">{error}</p> : null}
          <div className="modal-actions">
            <button type="submit" className="button">
              Unlock Pro
            </button>
          </div>
        </form>
        <p className="fine-print">
          Local preview key: <code>{PREVIEW_LICENSE_KEY}</code>
        </p>
      </div>
    </div>
  )
}
