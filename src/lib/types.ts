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
