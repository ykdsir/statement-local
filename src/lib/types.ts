export type StatementKind = 'ok' | 'scanned' | 'empty' | 'no-transactions'

export interface PdfTextItem {
  str: string
  x: number
  y: number
  width: number
  height: number
  page: number
}

export interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  debit: number | null
  credit: number | null
  balance: number | null
  section: string | null
  page: number
  sourceFile: string
}

export interface StatementPeriod {
  start: string | null
  end: string | null
  year: number | null
}

/** Normalized column keys detected from statement headers — never raw header text. */
export type DetectedColumnKey = 'date' | 'description' | 'amount' | 'debit' | 'credit' | 'balance'

/** Structural date shape only — never an actual calendar date value. */
export type DateFormatPattern = 'MM/DD' | 'MM/DD/YY' | 'MM/DD/YYYY' | 'YYYY-MM-DD' | 'mixed' | 'unknown'

export interface ParseResult {
  kind: StatementKind
  sourceFile: string
  pageCount: number
  rawCharCount: number
  openingBalance: number | null
  closingBalance: number | null
  period: StatementPeriod
  transactions: Transaction[]
  warnings: string[]
  layout: 'amount-balance' | 'debit-credit' | 'sectioned' | 'unknown'
  /** Privacy-safe: normalized column keys only (e.g. date, amount). */
  detectedColumns: DetectedColumnKey[]
  /** Privacy-safe: pattern of transaction dates, not the dates themselves. */
  dateFormatPattern: DateFormatPattern
}

export interface ReconcileRow {
  transactionId: string
  expectedBalance: number | null
  actualBalance: number | null
  matched: boolean
  reason: string | null
}

export interface ReconcileResult {
  rows: ReconcileRow[]
  matchedCount: number
  checkedCount: number
  openingMatched: boolean | null
  closingMatched: boolean | null
  summary: string
}
