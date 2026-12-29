import { describe, expect, it } from 'vitest'
import { parseStatementPdf } from './parsePdf'
import { reconcileStatement } from './reconcile'
import {
  generateBusinessCheckingSample,
  generateChasePersonalSample,
  generateScannedSample,
} from './samples'

describe('synthetic sample statements', () => {
  it('parses the Chase-style personal checking sample and reconciles cleanly', async () => {
    const pdf = await generateChasePersonalSample()
    const result = await parseStatementPdf(pdf, { sourceFile: 'chase-personal-sample.pdf' })

    expect(result.kind).toBe('ok')
    expect(result.transactions.length).toBeGreaterThanOrEqual(6)
    expect(result.openingBalance).not.toBeNull()
    expect(result.closingBalance).not.toBeNull()
    expect(result.transactions.some((tx) => /payroll|deposit/i.test(tx.description))).toBe(true)
    expect(result.transactions.every((tx) => /^\d{4}-\d{2}-\d{2}$/.test(tx.date))).toBe(true)

    const reconciled = reconcileStatement(result)
    expect(reconciled.matchedCount).toBe(reconciled.checkedCount)
    expect(reconciled.checkedCount).toBeGreaterThan(0)
    expect(reconciled.openingMatched).toBe(true)
    expect(reconciled.closingMatched).toBe(true)
  })

  it('parses the business checking sample with grouped sections', async () => {
    const pdf = await generateBusinessCheckingSample()
    const result = await parseStatementPdf(pdf, { sourceFile: 'business-checking-sample.pdf' })

    expect(result.kind).toBe('ok')
    expect(result.layout).toBe('sectioned')
    expect(result.transactions.length).toBeGreaterThanOrEqual(5)
    expect(result.transactions.some((tx) => (tx.section ?? '').toLowerCase().includes('deposit'))).toBe(true)
    expect(result.transactions.some((tx) => (tx.section ?? '').toLowerCase().includes('withdrawal'))).toBe(true)
    expect(result.transactions.some((tx) => tx.amount < 0)).toBe(true)
    expect(result.transactions.some((tx) => tx.amount > 0)).toBe(true)

    const reconciled = reconcileStatement(result)
    expect(reconciled.matchedCount).toBe(reconciled.checkedCount)
    expect(reconciled.closingMatched).toBe(true)
  })

  it('detects a scanned image-only sample PDF', async () => {
    const pdf = await generateScannedSample()
    const result = await parseStatementPdf(pdf, { sourceFile: 'scanned-sample.pdf' })
    expect(result.kind).toBe('scanned')
    expect(result.transactions).toHaveLength(0)
    expect(result.warnings.join(' ')).toMatch(/scanned|OCR/i)
  })
})
