import { describe, expect, it } from 'vitest'
import { parseStatementFromItems } from './parseStatement'
import type { PdfTextItem } from './types'

function item(str: string, x: number, y: number, page = 1): PdfTextItem {
  return { str, x, y, width: str.length * 6, height: 10, page }
}

describe('coordinate-aware statement parser', () => {
  it('reconstructs Date, Description, Amount, and Balance columns from x/y positions', () => {
    const items: PdfTextItem[] = [
      item('Statement Period: January 1, 2026 through January 31, 2026', 50, 740),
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
      item('POS DEBIT STARBUCKS', 110, 620),
      item('-6.45', 400, 620),
      item('5,643.73', 500, 620),
      item('Ending Balance', 50, 580),
      item('$5,643.73', 500, 580),
    ]

    const result = parseStatementFromItems(items, { sourceFile: 'chase.pdf', pageCount: 1 })

    expect(result.kind).toBe('ok')
    expect(result.openingBalance).toBe(2450.18)
    expect(result.closingBalance).toBe(5643.73)
    expect(result.transactions).toHaveLength(2)
    expect(result.transactions[0]).toMatchObject({
      date: '2026-01-03',
      description: 'Direct Deposit ACME PAYROLL',
      amount: 3200,
      balance: 5650.18,
    })
    expect(result.transactions[1]).toMatchObject({
      date: '2026-01-05',
      description: 'POS DEBIT STARBUCKS',
      amount: -6.45,
      balance: 5643.73,
    })
  })

  it('infers the year for Chase-style dates that omit the year', () => {
    const items: PdfTextItem[] = [
      item('For the period 01/01/2026 to 01/31/2026', 50, 740),
      item('DATE', 50, 660),
      item('DESCRIPTION', 110, 660),
      item('AMOUNT', 400, 660),
      item('BALANCE', 500, 660),
      item('01/12', 50, 640),
      item('CHECK 1042', 110, 640),
      item('-120.00', 400, 640),
      item('2,330.18', 500, 640),
    ]

    const result = parseStatementFromItems(items, { sourceFile: 'chase.pdf', pageCount: 1 })
    expect(result.transactions[0]?.date).toBe('2026-01-12')
  })

  it('reads grouped business-checking sections and signs withdrawals as negative', () => {
    const items: PdfTextItem[] = [
      item('Statement Period: March 1, 2026 - March 31, 2026', 50, 740),
      item('Opening Balance', 50, 710),
      item('$8,200.00', 500, 710),
      item('DEPOSITS AND ADDITIONS', 50, 680),
      item('DATE', 50, 660),
      item('DESCRIPTION', 110, 660),
      item('AMOUNT', 400, 660),
      item('BALANCE', 500, 660),
      item('03/04/2026', 50, 640),
      item('ACH CREDIT CLIENT PAYMENT', 110, 640),
      item('4,500.00', 400, 640),
      item('12,700.00', 500, 640),
      item('ELECTRONIC WITHDRAWALS', 50, 610),
      item('DATE', 50, 590),
      item('DESCRIPTION', 110, 590),
      item('AMOUNT', 400, 590),
      item('BALANCE', 500, 590),
      item('03/06/2026', 50, 570),
      item('ACH DEBIT OFFICE RENT', 110, 570),
      item('1,200.00', 400, 570),
      item('11,500.00', 500, 570),
      item('Closing Balance', 50, 530),
      item('$11,500.00', 500, 530),
    ]

    const result = parseStatementFromItems(items, { sourceFile: 'business.pdf', pageCount: 1 })
    expect(result.kind).toBe('ok')
    expect(result.layout).toBe('sectioned')
    expect(result.transactions).toHaveLength(2)
    expect(result.transactions[0]?.amount).toBe(4500)
    expect(result.transactions[0]?.section).toMatch(/deposit/i)
    expect(result.transactions[1]?.amount).toBe(-1200)
    expect(result.transactions[1]?.section).toMatch(/withdrawal/i)
  })

  it('detects image-only or empty-text PDFs as scanned', () => {
    const result = parseStatementFromItems([], { sourceFile: 'scan.pdf', pageCount: 2 })
    expect(result.kind).toBe('scanned')
    expect(result.transactions).toHaveLength(0)
    expect(result.warnings.join(' ')).toMatch(/scanned|OCR/i)
  })
})
