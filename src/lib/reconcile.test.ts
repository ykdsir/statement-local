import { describe, expect, it } from 'vitest'
import { reconcileStatement } from './reconcile'
import type { Transaction } from './types'

function row(
  id: string,
  amount: number,
  balance: number | null,
  description = id,
): Transaction {
  return {
    id,
    date: '2026-01-03',
    description,
    amount,
    debit: amount < 0 ? Math.abs(amount) : null,
    credit: amount > 0 ? amount : null,
    balance,
    section: null,
    page: 1,
    sourceFile: 'sample.pdf',
  }
}

describe('running-balance reconciliation', () => {
  it('marks every row reconciled when previous_balance + signed_amount equals current_balance', () => {
    const result = reconcileStatement({
      openingBalance: 2450.18,
      closingBalance: 5643.73,
      transactions: [
        row('a', 3200, 5650.18, 'Payroll'),
        row('b', -6.45, 5643.73, 'Coffee'),
      ],
    })

    expect(result.matchedCount).toBe(2)
    expect(result.checkedCount).toBe(2)
    expect(result.openingMatched).toBe(true)
    expect(result.closingMatched).toBe(true)
    expect(result.rows.every((item) => item.matched)).toBe(true)
    expect(result.summary).toBe('2 / 2 rows reconciled')
  })

  it('flags the mismatched row when a running balance does not add up', () => {
    const result = reconcileStatement({
      openingBalance: 2450.18,
      closingBalance: 5600,
      transactions: [
        row('a', 3200, 5650.18, 'Payroll'),
        row('b', -6.45, 5600, 'Coffee'),
      ],
    })

    expect(result.rows[0]?.matched).toBe(true)
    expect(result.rows[1]?.matched).toBe(false)
    expect(result.rows[1]?.reason).toMatch(/balance/i)
    expect(result.matchedCount).toBe(1)
    expect(result.checkedCount).toBe(2)
    expect(result.closingMatched).toBe(true)
    expect(result.summary).toBe('1 / 2 rows reconciled')
  })

  it('flags an opening-balance mismatch on the first row', () => {
    const result = reconcileStatement({
      openingBalance: 1000,
      closingBalance: 4300,
      transactions: [row('a', 3200, 4300, 'Payroll')],
    })

    expect(result.openingMatched).toBe(false)
    expect(result.rows[0]?.matched).toBe(false)
  })
})
