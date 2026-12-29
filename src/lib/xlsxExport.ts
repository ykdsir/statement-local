import writeExcelFile from 'write-excel-file/browser'
import type { Transaction } from './types'

export async function transactionsToXlsxBlob(transactions: Transaction[]): Promise<Blob> {
  const header = ['Date', 'Description', 'Amount', 'Debit', 'Credit', 'Balance', 'Section', 'Source File'].map(
    (value) => ({ value, fontWeight: 'bold' as const }),
  )

  const rows = transactions.map((tx) => [
    { value: tx.date, type: String },
    { value: tx.description, type: String },
    { value: tx.amount, type: Number, format: '0.00' },
    tx.debit === null ? null : { value: tx.debit, type: Number, format: '0.00' },
    tx.credit === null ? null : { value: tx.credit, type: Number, format: '0.00' },
    tx.balance === null ? null : { value: tx.balance, type: Number, format: '0.00' },
    { value: tx.section ?? '', type: String },
    { value: tx.sourceFile, type: String },
  ])

  return writeExcelFile([header, ...rows]).toBlob()
}
