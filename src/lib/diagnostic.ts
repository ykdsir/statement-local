import type { ParseResult, ReconcileResult } from './types'

export const APP_VERSION = '1.0.0'

export const LAYOUT_ISSUE_URL =
  'https://github.com/ykdsir/statement-local/issues/new?template=bank-layout.yml'

export const FEATURE_REQUEST_URL =
  'https://github.com/ykdsir/statement-local/issues/new?template=feature-request.yml'

export const PRO_WAITLIST_URL =
  'https://github.com/ykdsir/statement-local/issues/new?template=pro-waitlist.yml'

export interface DiagnosticInput {
  result: ParseResult
  reconciliation?: Pick<ReconcileResult, 'matchedCount' | 'checkedCount' | 'rows'>
  appVersion?: string
  routePath?: string
}

/**
 * Builds a plain-text diagnostic from structural metadata only.
 *
 * Hard privacy invariant: never include filenames, raw PDF text, account numbers,
 * transaction dates, merchant descriptions, dollar amounts, or balances.
 */
export function generateAnonymizedDiagnostic(input: DiagnosticInput): string {
  const { result } = input
  const appVersion = input.appVersion ?? APP_VERSION
  const routePath = normalizeRoutePath(input.routePath)
  const scannedOrEmpty = result.kind === 'scanned' || result.kind === 'empty'
  const parsedRows = result.transactions.length
  const reconciledRows = input.reconciliation?.matchedCount ?? 0
  const flaggedRows =
    input.reconciliation?.rows.filter((row) => !row.matched).length ??
    Math.max(0, (input.reconciliation?.checkedCount ?? 0) - (input.reconciliation?.matchedCount ?? 0))

  const columns =
    result.detectedColumns.length > 0
      ? result.detectedColumns.join(', ')
      : `none (column count: 0)`

  const lines = [
    'Statement Local — anonymized diagnostic',
    'Contains structural metadata only. No filenames, account numbers, dates, merchants, or amounts.',
    '',
    `appVersion: ${appVersion}`,
    `routePath: ${routePath}`,
    `pageCount: ${result.pageCount}`,
    `scannedOrEmptyText: ${scannedOrEmpty}`,
    `statementKind: ${result.kind}`,
    `layout: ${result.layout}`,
    `parsedRows: ${parsedRows}`,
    `reconciledRows: ${reconciledRows}`,
    `flaggedRows: ${flaggedRows}`,
    `detectedColumns: ${columns}`,
    `dateFormatPattern: ${result.dateFormatPattern}`,
    `openingBalanceDetected: ${result.openingBalance !== null}`,
    `closingBalanceDetected: ${result.closingBalance !== null}`,
  ]

  return lines.join('\n')
}

function normalizeRoutePath(routePath: string | undefined): string {
  if (!routePath || routePath.trim() === '') return '/'
  return routePath.startsWith('/') ? routePath : `/${routePath}`
}
