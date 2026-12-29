import { roundCents } from './money'
import type { ParseResult, ReconcileResult, ReconcileRow, Transaction } from './types'

const TOLERANCE = 0.009

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(roundCents(a) - roundCents(b)) <= TOLERANCE
}

export function reconcileStatement(input: {
  openingBalance: number | null
  closingBalance: number | null
  transactions: Transaction[]
}): ReconcileResult {
  const rows: ReconcileRow[] = []
  let previous = input.openingBalance
  let matchedCount = 0
  let checkedCount = 0

  for (const tx of input.transactions) {
    if (tx.balance === null) {
      if (previous !== null) previous = roundCents(previous + tx.amount)
      rows.push({
        transactionId: tx.id,
        expectedBalance: previous,
        actualBalance: null,
        matched: true,
        reason: null,
      })
      continue
    }

    checkedCount += 1
    if (previous === null) {
      previous = tx.balance
      matchedCount += 1
      rows.push({
        transactionId: tx.id,
        expectedBalance: tx.balance,
        actualBalance: tx.balance,
        matched: true,
        reason: null,
      })
      continue
    }

    const expected = roundCents(previous + tx.amount)
    const matched = nearlyEqual(expected, tx.balance)
    if (matched) matchedCount += 1
    rows.push({
      transactionId: tx.id,
      expectedBalance: expected,
      actualBalance: tx.balance,
      matched,
      reason: matched
        ? null
        : `Expected balance ${expected.toFixed(2)} after applying ${tx.amount.toFixed(2)}, found ${tx.balance.toFixed(2)}.`,
    })
    previous = tx.balance
  }

  let openingMatched: boolean | null = null
  if (input.openingBalance !== null && input.transactions[0]) {
    const first = input.transactions[0]
    if (first.balance !== null) {
      openingMatched = nearlyEqual(input.openingBalance + first.amount, first.balance)
    }
  }

  let closingMatched: boolean | null = null
  if (input.closingBalance !== null) {
    const lastWithBalance = [...input.transactions].reverse().find((tx) => tx.balance !== null)
    if (lastWithBalance?.balance !== null && lastWithBalance?.balance !== undefined) {
      closingMatched = nearlyEqual(lastWithBalance.balance, input.closingBalance)
    } else if (previous !== null) {
      closingMatched = nearlyEqual(previous, input.closingBalance)
    }
  }

  return {
    rows,
    matchedCount,
    checkedCount,
    openingMatched,
    closingMatched,
    summary: `${matchedCount} / ${checkedCount} rows reconciled`,
  }
}

export function reconcileParsed(result: ParseResult): ReconcileResult {
  return reconcileStatement(result)
}
