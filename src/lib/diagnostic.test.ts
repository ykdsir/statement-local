import { describe, expect, it } from 'vitest'
import { generateAnonymizedDiagnostic } from './diagnostic'
import { parseStatementFromItems } from './parseStatement'
import { reconcileParsed } from './reconcile'
import type { ParseResult, PdfTextItem } from './types'

function item(str: string, x: number, y: number, page = 1): PdfTextItem {
  return { str, x, y, width: str.length * 6, height: 10, page }
}

const SENSITIVE_FILENAME = 'chase-real-****4521-jan2026.pdf'
const SENSITIVE_MERCHANTS = ['Direct Deposit ACME PAYROLL', 'POS DEBIT STARBUCKS #1842', 'UTILITY PAYMENT CITY WATER']
const SENSITIVE_AMOUNTS = ['3,200.00', '-6.45', '2450.18', '5650.18', '$2,450.18', '$5,650.18']
const SENSITIVE_DATES = ['01/03', '01/05', '2026-01-03', '2026-01-05', 'January 1, 2026']
const SENSITIVE_ACCOUNT = '****4521'

function chaseLikeItems(): PdfTextItem[] {
  return [
    item('Statement Period: January 1, 2026 through January 31, 2026', 50, 740),
    item('Account Number: ****4521', 50, 720),
    item('Beginning Balance', 50, 700),
    item('$2,450.18', 500, 700),
    item('DATE', 50, 660),
    item('DESCRIPTION', 110, 660),
    item('AMOUNT', 400, 660),
    item('BALANCE', 500, 660),
    item('01/03', 50, 640),
    item('Direct Deposit ACME PAYROLL', 110, 640),
    item('3,200.00', 400, 640),
    item('5,650.18', 500, 640),
    item('01/05', 50, 620),
    item('POS DEBIT STARBUCKS #1842', 110, 620),
    item('-6.45', 400, 620),
    item('5,643.73', 500, 620),
    item('Ending Balance', 50, 580),
    item('$5,643.73', 500, 580),
  ]
}

function assertNoSensitiveLeak(diagnostic: string, result: ParseResult) {
  expect(diagnostic).not.toContain(SENSITIVE_FILENAME)
  expect(diagnostic).not.toContain(result.sourceFile)
  expect(diagnostic).not.toContain(SENSITIVE_ACCOUNT)

  for (const merchant of SENSITIVE_MERCHANTS) {
    expect(diagnostic).not.toContain(merchant)
  }
  for (const amount of SENSITIVE_AMOUNTS) {
    expect(diagnostic).not.toContain(amount)
  }
  for (const date of SENSITIVE_DATES) {
    expect(diagnostic).not.toContain(date)
  }

  for (const tx of result.transactions) {
    expect(diagnostic).not.toContain(tx.description)
    expect(diagnostic).not.toContain(tx.date)
    expect(diagnostic).not.toContain(tx.amount.toFixed(2))
    if (tx.balance !== null) {
      expect(diagnostic).not.toContain(tx.balance.toFixed(2))
    }
    expect(diagnostic).not.toContain(tx.sourceFile)
  }

  if (result.openingBalance !== null) {
    expect(diagnostic).not.toContain(result.openingBalance.toFixed(2))
    expect(diagnostic).not.toContain(String(result.openingBalance))
  }
  if (result.closingBalance !== null) {
    expect(diagnostic).not.toContain(result.closingBalance.toFixed(2))
    expect(diagnostic).not.toContain(String(result.closingBalance))
  }
}

describe('generateAnonymizedDiagnostic', () => {
  it('emits structural metadata only and never leaks sensitive statement fields', () => {
    const result = parseStatementFromItems(chaseLikeItems(), {
      sourceFile: SENSITIVE_FILENAME,
      pageCount: 2,
    })
    const reconciliation = reconcileParsed(result)
    const diagnostic = generateAnonymizedDiagnostic({
      result,
      reconciliation,
      appVersion: '1.0.0',
      routePath: '/',
    })

    expect(result.kind).toBe('ok')
    expect(result.transactions.length).toBeGreaterThan(0)
    expect(diagnostic).toContain('appVersion: 1.0.0')
    expect(diagnostic).toContain('routePath: /')
    expect(diagnostic).toContain('pageCount: 2')
    expect(diagnostic).toContain('scannedOrEmptyText: false')
    expect(diagnostic).toContain(`parsedRows: ${result.transactions.length}`)
    expect(diagnostic).toContain(`reconciledRows: ${reconciliation.matchedCount}`)
    expect(diagnostic).toMatch(/flaggedRows: \d+/)
    expect(diagnostic).toContain('detectedColumns: date, description, amount, balance')
    expect(diagnostic).toContain('dateFormatPattern: MM/DD')
    expect(diagnostic).toContain('openingBalanceDetected: true')
    expect(diagnostic).toContain('closingBalanceDetected: true')
    expect(diagnostic).toMatch(/openingBalanceDetected: true/)
    expect(diagnostic).not.toMatch(/openingBalanceDetected: \$/)
    expect(diagnostic).not.toMatch(/closingBalanceDetected: \$/)

    assertNoSensitiveLeak(diagnostic, result)
  })

  it('never includes dollar amounts or balances even when reconciliation flags rows', () => {
    const result = parseStatementFromItems(
      [
        item('Beginning Balance', 50, 700),
        item('$1,000.00', 500, 700),
        item('DATE', 50, 660),
        item('DESCRIPTION', 110, 660),
        item('AMOUNT', 400, 660),
        item('BALANCE', 500, 660),
        item('03/04/2026', 50, 640),
        item('UTILITY PAYMENT CITY WATER', 110, 640),
        item('-50.00', 400, 640),
        item('999.00', 500, 640),
        item('Ending Balance', 50, 600),
        item('$900.00', 500, 600),
      ],
      { sourceFile: 'business-water-bill.pdf', pageCount: 1 },
    )

    const reconciliation = reconcileParsed(result)
    expect(reconciliation.rows.some((row) => !row.matched)).toBe(true)

    const diagnostic = generateAnonymizedDiagnostic({
      result,
      reconciliation,
      routePath: '/banks/chase-statement-to-csv',
    })

    expect(diagnostic).toContain('dateFormatPattern: MM/DD/YYYY')
    expect(diagnostic).toContain('flaggedRows: 1')
    expect(diagnostic).not.toContain('1,000.00')
    expect(diagnostic).not.toContain('1000')
    expect(diagnostic).not.toContain('999.00')
    expect(diagnostic).not.toContain('900.00')
    expect(diagnostic).not.toContain('-50.00')
    expect(diagnostic).not.toContain('UTILITY PAYMENT CITY WATER')
    expect(diagnostic).not.toContain('03/04/2026')
    expect(diagnostic).not.toContain('business-water-bill.pdf')
    expect(diagnostic).not.toContain(reconciliation.summary)
  })

  it('reports scanned/empty-text detection without embedding PDF text', () => {
    const result = parseStatementFromItems([item('x', 10, 10)], {
      sourceFile: 'scanned-secret.pdf',
      pageCount: 3,
    })
    const diagnostic = generateAnonymizedDiagnostic({ result, routePath: 'converter' })

    expect(result.kind).toBe('scanned')
    expect(diagnostic).toContain('scannedOrEmptyText: true')
    expect(diagnostic).toContain('pageCount: 3')
    expect(diagnostic).toContain('parsedRows: 0')
    expect(diagnostic).toContain('routePath: /converter')
    expect(diagnostic).not.toContain('scanned-secret.pdf')
    for (const warning of result.warnings) {
      expect(diagnostic).not.toContain(warning)
    }
  })
})
