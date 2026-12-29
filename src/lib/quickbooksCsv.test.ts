import { describe, expect, it } from 'vitest'
import { transactionsToQuickBooksCsv } from './quickbooksCsv'
import type { Transaction } from './types'

const sample: Transaction = {
  id: '1',
  date: '2026-01-03',
  description: 'ACME, INC PAYROLL',
  amount: 3200,
  debit: null,
  credit: 3200,
  balance: 5650.18,
  section: null,
  page: 1,
  sourceFile: 'sample.pdf',
}

describe('QuickBooks CSV export', () => {
  it('writes Date, Description, Amount with MM/DD/YYYY dates and escaped descriptions', () => {
    const csv = transactionsToQuickBooksCsv([sample])
    expect(csv.split('\n')[0]).toBe('Date,Description,Amount')
    expect(csv).toContain('01/03/2026')
    expect(csv).toContain('"ACME, INC PAYROLL"')
    expect(csv).toContain('3200.00')
  })
})
