import { formatMoney } from './money'
import type { Transaction } from './types'

export function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const header = ['Date', 'Description', 'Amount', 'Debit', 'Credit', 'Balance', 'Section', 'Source File']
  const lines = [header.join(',')]

  for (const tx of transactions) {
    const row = [
      tx.date,
      tx.description,
      formatMoney(tx.amount),
      formatMoney(tx.debit),
      formatMoney(tx.credit),
      formatMoney(tx.balance),
      tx.section ?? '',
      tx.sourceFile,
    ].map((field) => escapeCsvField(field))
    lines.push(row.join(','))
  }

  return `${lines.join('\n')}\n`
}
