import { useMemo, useRef, useState, type DragEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { trackEvent } from '../config/analytics'
import { transactionsToCsv } from '../lib/csv'
import {
  APP_VERSION,
  generateAnonymizedDiagnostic,
  LAYOUT_ISSUE_URL,
} from '../lib/diagnostic'
import { downloadBlob, downloadText } from '../lib/download'
import { transactionsToQuickBooksCsv } from '../lib/quickbooksCsv'
import { parseMoney, roundCents } from '../lib/money'
import { parseStatementPdf } from '../lib/parsePdf'
import { readStoredProUnlock, storeProUnlock } from '../lib/license'
import { reconcileStatement } from '../lib/reconcile'
import { SAMPLE_FILES } from '../lib/samples'
import type { ParseResult, Transaction } from '../lib/types'
import { transactionsToXlsxBlob } from '../lib/xlsxExport'
import { ProModal } from './ProModal'

interface LoadedStatement {
  fileName: string
  result: ParseResult
}

function cloneTransactions(statements: LoadedStatement[]): Transaction[] {
  return statements.flatMap((statement) => statement.result.transactions.map((tx) => ({ ...tx })))
}

function applyAmount(tx: Transaction, amount: number): Transaction {
  const signed = roundCents(amount)
  return {
    ...tx,
    amount: signed,
    debit: signed < 0 ? Math.abs(signed) : null,
    credit: signed > 0 ? signed : null,
  }
}

export function Converter() {
  const inputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const [dragOver, setDragOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statements, setStatements] = useState<LoadedStatement[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pro, setPro] = useState(() => readStoredProUnlock())
  const [proOpen, setProOpen] = useState(false)
  const [proReason, setProReason] = useState('Pro unlocks multi-statement merge and Excel export.')
  const [diagnosticPreviewOpen, setDiagnosticPreviewOpen] = useState(false)
  const [diagnosticCopied, setDiagnosticCopied] = useState(false)

  const primary = statements[0]?.result ?? null
  const reconciliation = useMemo(
    () =>
      reconcileStatement({
        openingBalance: statements.length === 1 ? (primary?.openingBalance ?? null) : null,
        closingBalance: statements.length === 1 ? (primary?.closingBalance ?? null) : null,
        transactions,
      }),
    [primary, statements.length, transactions],
  )

  const mismatchIds = useMemo(() => {
    return new Set(reconciliation.rows.filter((row) => !row.matched).map((row) => row.transactionId))
  }, [reconciliation])

  const flaggedCount = mismatchIds.size
  const diagnosticText = useMemo(() => {
    if (!primary) return ''
    return generateAnonymizedDiagnostic({
      result: primary,
      reconciliation,
      appVersion: APP_VERSION,
      routePath: location.pathname || '/',
    })
  }, [primary, reconciliation, location.pathname])

  async function copyDiagnostic() {
    if (!diagnosticText) return
    try {
      await navigator.clipboard.writeText(diagnosticText)
      setDiagnosticCopied(true)
      window.setTimeout(() => setDiagnosticCopied(false), 2000)
      trackEvent('copy_diagnostic', { flagged: flaggedCount })
    } catch {
      setDiagnosticPreviewOpen(true)
    }
  }

  async function convertFiles(files: File[]) {
    const pdfs = files.filter((file) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))
    if (pdfs.length === 0) {
      setError('Please choose one or more PDF bank statements.')
      return
    }

    if (pdfs.length > 1 && !pro) {
      setProReason('Free conversion handles one statement at a time. Unlock Pro to merge several PDFs into one export.')
      setProOpen(true)
    }

    const selected = pro ? pdfs : pdfs.slice(0, 1)
    setBusy(true)
    setError(null)

    try {
      const loaded: LoadedStatement[] = []
      for (const file of selected) {
        const buffer = await file.arrayBuffer()
        const result = await parseStatementPdf(buffer, { sourceFile: file.name })
        loaded.push({ fileName: file.name, result })
      }
      setStatements(loaded)
      setTransactions(cloneTransactions(loaded))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The PDF could not be read in this browser.')
    } finally {
      setBusy(false)
    }
  }

  async function loadSample(kind: keyof typeof SAMPLE_FILES) {
    const sample = SAMPLE_FILES[kind]
    setBusy(true)
    setError(null)
    try {
      const bytes = await sample.generate()
      const result = await parseStatementPdf(bytes, { sourceFile: sample.fileName })
      setStatements([{ fileName: sample.fileName, result }])
      setTransactions(result.transactions.map((tx) => ({ ...tx })))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The sample statement could not be generated.')
    } finally {
      setBusy(false)
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragOver(false)
    void convertFiles([...event.dataTransfer.files])
  }

  function updateTransaction(id: string, patch: Partial<Transaction>) {
    setTransactions((current) =>
      current.map((tx) => {
        if (tx.id !== id) return tx
        const next = { ...tx, ...patch }
        if (patch.amount !== undefined) return applyAmount(next, patch.amount)
        return next
      }),
    )
  }

  function exportCsv() {
    downloadText(transactionsToCsv(transactions), 'bank-statement.csv', 'text/csv;charset=utf-8')
    trackEvent('export_csv', { rows: transactions.length })
  }

  function exportQuickBooksCsv() {
    downloadText(
      transactionsToQuickBooksCsv(transactions),
      'bank-statement-quickbooks.csv',
      'text/csv;charset=utf-8',
    )
    trackEvent('export_quickbooks_csv', { rows: transactions.length })
  }

  async function exportXlsx() {
    if (!pro) {
      setProReason('Excel (.xlsx) export is a Pro feature. Free conversion includes instant CSV download.')
      setProOpen(true)
      return
    }
    const blob = await transactionsToXlsxBlob(transactions)
    downloadBlob(blob, 'bank-statement.xlsx')
    trackEvent('export_xlsx', { rows: transactions.length })
  }

  const scanned = statements.some((statement) => statement.result.kind === 'scanned')
  const noRows = statements.length > 0 && transactions.length === 0 && !scanned
  const showFeedback = statements.length > 0
  const feedbackEmphasized = scanned || noRows || flaggedCount > 0

  return (
    <section className="converter" aria-labelledby="converter-heading">
      <div className="converter-head">
        <div>
          <p className="eyebrow">Local converter</p>
          <h2 id="converter-heading">Drop a statement PDF</h2>
        </div>
        <span className={`plan-pill ${pro ? 'pro' : ''}`}>{pro ? 'Pro unlocked' : 'Free plan'}</span>
      </div>

      <div
        className={`dropzone ${dragOver ? 'active' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <p>Drag and drop PDF statements here, or choose files from your device.</p>
        <div className="dropzone-actions">
          <button type="button" className="button" onClick={() => inputRef.current?.click()} disabled={busy}>
            Choose PDF files
          </button>
          <button type="button" className="button secondary" onClick={() => void loadSample('chase')} disabled={busy}>
            Try Chase sample
          </button>
          <button type="button" className="button secondary" onClick={() => void loadSample('business')} disabled={busy}>
            Try business sample
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(event) => {
            void convertFiles([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
        <p className="fine-print">Files stay in this browser. Nothing is uploaded.</p>
      </div>

      {busy ? <p className="status">Reading the PDF locally…</p> : null}
      {error ? <p className="banner error">{error}</p> : null}

      {scanned ? (
        <p className="banner warn">
          This PDF looks scanned or image-only. This version extracts text coordinates and does not run OCR.
        </p>
      ) : null}

      {noRows ? (
        <p className="banner warn">
          Text was found, but no transaction table could be reconstructed. Try a text-based statement PDF.
        </p>
      ) : null}

      {showFeedback && (feedbackEmphasized || transactions.length === 0) ? (
        <FeedbackStrip
          emphasized
          diagnosticText={diagnosticText}
          previewOpen={diagnosticPreviewOpen}
          copied={diagnosticCopied}
          onTogglePreview={() => setDiagnosticPreviewOpen((open) => !open)}
          onCopy={() => void copyDiagnostic()}
        />
      ) : null}

      {statements.length > 0 && transactions.length > 0 ? (
        <div className="results">
          <div className="summary-row">
            <div>
              <strong>{transactions.length}</strong> transactions from {statements.length}{' '}
              {statements.length === 1 ? 'statement' : 'statements'}
            </div>
            <span className={`badge ${reconciliation.matchedCount === reconciliation.checkedCount ? 'ok' : 'bad'}`}>
              {reconciliation.summary}
            </span>
          </div>

          {!feedbackEmphasized ? (
            <FeedbackStrip
              emphasized={false}
              diagnosticText={diagnosticText}
              previewOpen={diagnosticPreviewOpen}
              copied={diagnosticCopied}
              onTogglePreview={() => setDiagnosticPreviewOpen((open) => !open)}
              onCopy={() => void copyDiagnostic()}
            />
          ) : null}

          <dl className="balance-meta">
            <div>
              <dt>Opening balance</dt>
              <dd>{primary?.openingBalance?.toFixed(2) ?? '—'}</dd>
            </div>
            <div>
              <dt>Closing balance</dt>
              <dd>{primary?.closingBalance?.toFixed(2) ?? '—'}</dd>
            </div>
            <div>
              <dt>Opening check</dt>
              <dd>{formatCheck(reconciliation.openingMatched)}</dd>
            </div>
            <div>
              <dt>Closing check</dt>
              <dd>{formatCheck(reconciliation.closingMatched)}</dd>
            </div>
          </dl>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Balance</th>
                  <th>Section</th>
                  <th>Check</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const mismatch = mismatchIds.has(tx.id)
                  const rowCheck = reconciliation.rows.find((row) => row.transactionId === tx.id)
                  return (
                    <tr key={tx.id} className={mismatch ? 'mismatch' : ''}>
                      <td>
                        <input
                          value={tx.date}
                          onChange={(event) => updateTransaction(tx.id, { date: event.target.value })}
                          aria-label="Transaction date"
                        />
                      </td>
                      <td>
                        <input
                          value={tx.description}
                          onChange={(event) => updateTransaction(tx.id, { description: event.target.value })}
                          aria-label="Transaction description"
                        />
                      </td>
                      <td className="num">
                        <input
                          value={tx.amount.toFixed(2)}
                          onChange={(event) => {
                            const parsed = parseMoney(event.target.value) ?? Number(event.target.value)
                            if (Number.isFinite(parsed)) updateTransaction(tx.id, { amount: parsed })
                          }}
                          aria-label="Transaction amount"
                        />
                      </td>
                      <td className="num">
                        <input
                          value={tx.balance === null ? '' : tx.balance.toFixed(2)}
                          onChange={(event) => {
                            const value = event.target.value.trim()
                            updateTransaction(tx.id, {
                              balance: value === '' ? null : (parseMoney(value) ?? Number(value)),
                            })
                          }}
                          aria-label="Transaction balance"
                        />
                      </td>
                      <td>{tx.section ?? '—'}</td>
                      <td className={mismatch ? 'bad-text' : 'ok-text'}>
                        {tx.balance === null ? 'No balance' : mismatch ? rowCheck?.reason ?? 'Mismatch' : 'Reconciled'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="export-row">
            <button type="button" className="button" onClick={exportCsv}>
              Download CSV
            </button>
            <button type="button" className="button secondary" onClick={exportQuickBooksCsv}>
              Download QuickBooks CSV
            </button>
            <button type="button" className="button secondary" onClick={() => void exportXlsx()}>
              Download Excel
            </button>
          </div>
        </div>
      ) : null}

      <ProModal
        open={proOpen}
        reason={proReason}
        onClose={() => setProOpen(false)}
        onUnlock={() => {
          storeProUnlock(true)
          setPro(true)
          setProOpen(false)
        }}
      />
    </section>
  )
}

function formatCheck(value: boolean | null): string {
  if (value === null) return 'Not available'
  return value ? 'Matched' : 'Mismatch'
}

function FeedbackStrip({
  emphasized,
  diagnosticText,
  previewOpen,
  copied,
  onTogglePreview,
  onCopy,
}: {
  emphasized: boolean
  diagnosticText: string
  previewOpen: boolean
  copied: boolean
  onTogglePreview: () => void
  onCopy: () => void
}) {
  return (
    <div className={`feedback-strip ${emphasized ? 'emphasized' : ''}`}>
      <div className="feedback-copy">
        <p>
          {emphasized
            ? 'Layout look off? Copy an anonymized diagnostic (structure only — no amounts, dates, or merchants) and report it on GitHub.'
            : 'Something odd in the layout? You can share an anonymized diagnostic without uploading your statement.'}
        </p>
        <div className="feedback-actions">
          <button type="button" className="button secondary" onClick={onCopy}>
            {copied ? 'Copied' : 'Copy anonymized diagnostic'}
          </button>
          <button type="button" className="button secondary" onClick={onTogglePreview}>
            {previewOpen ? 'Hide preview' : 'Preview diagnostic'}
          </button>
          <a className="button secondary feedback-link" href={LAYOUT_ISSUE_URL} target="_blank" rel="noopener noreferrer">
            Report layout issue
          </a>
        </div>
      </div>
      {previewOpen ? (
        <pre className="diagnostic-preview" tabIndex={0}>
          {diagnosticText}
        </pre>
      ) : null}
    </div>
  )
}
