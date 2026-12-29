import { describe, expect, it } from 'vitest'
import { escapeCsvField, transactionsToCsv } from './csv'
import type { Transaction } from './types'

function tx(partial: Partial<Transaction> & Pick<Transaction, 'description'>): Transaction {
  return {
    id: '1',
    date: '2026-01-03',
    amount: -6.45,
    debit: 6.45,
    credit: null,
    balance: 2443.73,
    section: null,
    page: 1,
    sourceFile: 'sample.pdf',
    ...partial,
  }
}

describe('CSV escaping', () => {
  it('leaves plain fields unchanged', () => {
    expect(escapeCsvField('Direct Deposit')).toBe('Direct Deposit')
  })

  it('quotes fields that contain commas', () => {
    expect(escapeCsvField('ACME, INC PAYROLL')).toBe('"ACME, INC PAYROLL"')
  })

  it('doubles embedded quotes and wraps the field', () => {
    expect(escapeCsvField('POS "STARBUCKS" #12')).toBe('"POS ""STARBUCKS"" #12"')
  })

  it('quotes fields that contain newlines', () => {
    expect(escapeCsvField('LINE1\nLINE2')).toBe('"LINE1\nLINE2"')
  })

  it('writes a header and escaped transaction rows', () => {
    const csv = transactionsToCsv([
      tx({ description: 'ACME, INC PAYROLL', amount: 3200, debit: null, credit: 3200, balance: 5650.18 }),
    ])
    expect(csv.split('\n')[0]).toBe('Date,Description,Amount,Debit,Credit,Balance,Section,Source File')
    expect(csv).toContain('"ACME, INC PAYROLL"')
    expect(csv).toContain('3200.00')
  })
})
