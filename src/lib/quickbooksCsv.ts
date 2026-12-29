import { escapeCsvField } from './csv'
import { formatMoney } from './money'
import type { Transaction } from './types'

export function toQuickBooksDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return isoDate
  return `${match[2]}/${match[3]}/${match[1]}`
}

export function transactionsToQuickBooksCsv(transactions: Transaction[]): string {
  const lines = ['Date,Description,Amount']
  for (const tx of transactions) {
    lines.push(
      [toQuickBooksDate(tx.date), tx.description, formatMoney(tx.amount)]
        .map((field) => escapeCsvField(field))
        .join(','),
    )
  }
  return `${lines.join('\n')}\n`
}
