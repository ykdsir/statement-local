import { parseMoney, roundCents } from './money'
import type {
  DateFormatPattern,
  DetectedColumnKey,
  ParseResult,
  PdfTextItem,
  StatementPeriod,
  Transaction,
} from './types'

interface Row {
  page: number
  y: number
  items: PdfTextItem[]
  text: string
}

type ColumnKey = 'date' | 'description' | 'amount' | 'debit' | 'credit' | 'balance'

interface Column {
  key: ColumnKey
  x: number
}

const HEADER_ALIASES: Record<ColumnKey, RegExp> = {
  date: /^(date|posting date|trans(?:action)? date|posted)$/i,
  description: /^(description|details|transaction|memo|narrative|activity)$/i,
  amount: /^(amount|amt)$/i,
  debit: /^(debit|debits|withdrawal|withdrawals|payments?)$/i,
  credit: /^(credit|credits|deposit|deposits)$/i,
  balance: /^(balance|running balance|ending balance)$/i,
}

const SECTION_PATTERN =
  /^(deposits?( and (?:other )?additions)?|electronic deposits?|other deposits?|withdrawals?|electronic withdrawals?|atm(?: &| and)? debit card withdrawals?|checks?( paid)?|fees?(?: charged)?|other withdrawals?|service charges?|purchases?)$/i

const DATE_PATTERN = /^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?$/
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function classifyDateFormat(raw: string): DateFormatPattern | null {
  const text = raw.trim()
  if (ISO_DATE_PATTERN.test(text)) return 'YYYY-MM-DD'
  const match = DATE_PATTERN.exec(text)
  if (!match) return null
  if (!match[3]) return 'MM/DD'
  return match[3].length <= 2 ? 'MM/DD/YY' : 'MM/DD/YYYY'
}

function mergeDateFormat(current: DateFormatPattern, next: DateFormatPattern | null): DateFormatPattern {
  if (!next) return current
  if (current === 'unknown') return next
  if (current !== next) return 'mixed'
  return current
}

function usableItems(items: PdfTextItem[]): PdfTextItem[] {
  return items.filter((item) => item.str.trim().length > 0)
}

function groupRows(items: PdfTextItem[]): Row[] {
  const sorted = [...usableItems(items)].sort((a, b) => {
    if (a.page !== b.page) return a.page - b.page
    if (Math.abs(a.y - b.y) > 0.5) return b.y - a.y
    return a.x - b.x
  })

  const rows: Row[] = []
  for (const item of sorted) {
    const current = rows[rows.length - 1]
    const tolerance = Math.max(3.2, item.height * 0.45)
    if (current && current.page === item.page && Math.abs(current.y - item.y) <= tolerance) {
      current.items.push(item)
      current.items.sort((a, b) => a.x - b.x)
      current.text = current.items.map((entry) => entry.str.trim()).join(' ')
      current.y = (current.y + item.y) / 2
    } else {
      rows.push({
        page: item.page,
        y: item.y,
        items: [item],
        text: item.str.trim(),
      })
    }
  }
  return rows
}

function detectColumns(row: Row): Column[] | null {
  const columns: Column[] = []
  for (const item of row.items) {
    const label = item.str.trim()
    for (const [key, pattern] of Object.entries(HEADER_ALIASES) as Array<[ColumnKey, RegExp]>) {
      if (pattern.test(label) && !columns.some((column) => column.key === key)) {
        columns.push({ key, x: item.x })
      }
    }
  }

  const keys = new Set(columns.map((column) => column.key))
  const hasDate = keys.has('date')
  const hasDescription = keys.has('description')
  const hasMoney = keys.has('amount') || keys.has('debit') || keys.has('credit') || keys.has('balance')
  if (hasDate && hasDescription && hasMoney) {
    return columns.sort((a, b) => a.x - b.x)
  }
  return null
}

function assignColumns(row: Row, columns: Column[]): Partial<Record<ColumnKey, string>> {
  const assigned: Partial<Record<ColumnKey, string[]>> = {}
  for (const item of row.items) {
    let nearest = columns[0]
    let best = Number.POSITIVE_INFINITY
    for (const column of columns) {
      const distance = Math.abs(item.x - column.x)
      if (distance < best) {
        best = distance
        nearest = column
      }
    }
    if (!nearest) continue
    assigned[nearest.key] ??= []
    assigned[nearest.key]?.push(item.str.trim())
  }

  const result: Partial<Record<ColumnKey, string>> = {}
  for (const [key, values] of Object.entries(assigned) as Array<[ColumnKey, string[]]>) {
    result[key] = values.join(' ').trim()
  }
  return result
}

function parseDate(raw: string, period: StatementPeriod): string | null {
  const text = raw.trim()
  const iso = ISO_DATE_PATTERN.exec(text)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`

  const match = DATE_PATTERN.exec(text)
  if (!match) return null
  const month = Number(match[1])
  const day = Number(match[2])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  let year = match[3] ? Number(match[3]) : inferYear(month, period)
  if (year < 100) year += 2000
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function inferYear(month: number, period: StatementPeriod): number {
  if (period.start && period.end) {
    const startYear = Number(period.start.slice(0, 4))
    const endYear = Number(period.end.slice(0, 4))
    const endMonth = Number(period.end.slice(5, 7))
    if (startYear !== endYear && month <= endMonth) return endYear
    return startYear
  }
  return period.year ?? new Date().getFullYear()
}

function extractPeriod(text: string): StatementPeriod {
  const named =
    /(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\s+(?:through|to|-)\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})/i.exec(
      text,
    )
  if (named) {
    const start = toIso(named[1], Number(named[2]), Number(named[3]))
    const end = toIso(named[4], Number(named[5]), Number(named[6]))
    return { start, end, year: Number(named[3]) }
  }

  const numeric =
    /(\d{1,2}\/\d{1,2}\/\d{2,4})\s*(?:to|through|-)\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i.exec(text)
  if (numeric) {
    const start = parseDate(numeric[1], { start: null, end: null, year: null })
    const end = parseDate(numeric[2], { start: null, end: null, year: null })
    return { start, end, year: start ? Number(start.slice(0, 4)) : null }
  }

  const yearMatch = /\b(20\d{2})\b/.exec(text)
  return { start: null, end: null, year: yearMatch ? Number(yearMatch[1]) : null }
}

function toIso(monthName: string, day: number, year: number): string {
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ]
  const month = months.indexOf(monthName.toLowerCase()) + 1
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function extractLabeledBalance(text: string, labels: RegExp): number | null {
  const match = labels.exec(text)
  if (!match) return null
  return parseMoney(match[1] ?? '')
}

function sectionSign(section: string | null): 1 | -1 | 0 {
  if (!section) return 0
  if (/deposit|addition|credit/i.test(section) && !/withdraw/i.test(section)) return 1
  if (/withdraw|debit|fee|check|atm|purchase|payment|charge/i.test(section)) return -1
  return 0
}

function signedAmount(fields: Partial<Record<ColumnKey, string>>, section: string | null): number | null {
  const debit = fields.debit ? parseMoney(fields.debit) : null
  const credit = fields.credit ? parseMoney(fields.credit) : null
  if (debit !== null || credit !== null) {
    return roundCents((credit ?? 0) - Math.abs(debit ?? 0))
  }

  const amount = fields.amount ? parseMoney(fields.amount) : null
  if (amount === null) return null
  const sign = sectionSign(section)
  if (sign === -1 && amount > 0) return roundCents(-amount)
  if (sign === 1 && amount < 0) return roundCents(Math.abs(amount))
  return amount
}

export function parseStatementFromItems(
  items: PdfTextItem[],
  options: { sourceFile: string; pageCount: number },
): ParseResult {
  const rawCharCount = usableItems(items).reduce((sum, item) => sum + item.str.replace(/\s+/g, '').length, 0)
  const fullText = usableItems(items)
    .map((item) => item.str)
    .join(' ')

  if (rawCharCount < 30) {
    return {
      kind: options.pageCount === 0 ? 'empty' : 'scanned',
      sourceFile: options.sourceFile,
      pageCount: options.pageCount,
      rawCharCount,
      openingBalance: null,
      closingBalance: null,
      period: { start: null, end: null, year: null },
      transactions: [],
      warnings: [
        'This PDF has little or no extractable text. Scanned or image-only statements need OCR, which is not supported in this version.',
      ],
      layout: 'unknown',
      detectedColumns: [],
      dateFormatPattern: 'unknown',
    }
  }

  const period = extractPeriod(fullText)
  const openingBalance = extractLabeledBalance(
    fullText,
    /(?:beginning|opening|previous)\s+balance[:\s]*(-?\$?\(?[\d,]+\.\d{2}\)?)/i,
  )
  const closingBalance = extractLabeledBalance(
    fullText,
    /(?:ending|closing|new)\s+balance[:\s]*(-?\$?\(?[\d,]+\.\d{2}\)?)/i,
  )

  const rows = groupRows(items)
  const transactions: Transaction[] = []
  let columns: Column[] | null = null
  let detectedColumns: DetectedColumnKey[] = []
  let dateFormatPattern: DateFormatPattern = 'unknown'
  let section: string | null = null
  let sawSection = false
  let sawDebitCredit = false

  for (const row of rows) {
    const header = detectColumns(row)
    if (header) {
      columns = header
      detectedColumns = header.map((column) => column.key)
      if (header.some((column) => column.key === 'debit' || column.key === 'credit')) {
        sawDebitCredit = true
      }
      continue
    }

    if (SECTION_PATTERN.test(row.text.trim())) {
      section = row.text.trim()
      sawSection = true
      continue
    }

    if (!columns) continue

    const fields = assignColumns(row, columns)
    const rawDate = fields.date ?? row.items[0]?.str ?? ''
    const date = fields.date ? parseDate(fields.date, period) : parseDate(row.items[0]?.str ?? '', period)
    const amount = signedAmount(fields, section)
    const description = (fields.description ?? '').trim()

    if (!date && transactions.length > 0 && description && amount === null && !fields.balance) {
      const previous = transactions[transactions.length - 1]
      previous.description = `${previous.description} ${description}`.trim()
      continue
    }

    if (!date || amount === null) continue

    dateFormatPattern = mergeDateFormat(dateFormatPattern, classifyDateFormat(rawDate))

    const debitValue = fields.debit ? parseMoney(fields.debit) : amount < 0 ? Math.abs(amount) : null
    const creditValue = fields.credit ? parseMoney(fields.credit) : amount > 0 ? amount : null
    const balance = fields.balance ? parseMoney(fields.balance) : null

    transactions.push({
      id: `${options.sourceFile}-${transactions.length + 1}`,
      date,
      description: description || row.text,
      amount,
      debit: debitValue === null ? null : Math.abs(debitValue),
      credit: creditValue === null ? null : Math.abs(creditValue),
      balance,
      section,
      page: row.page,
      sourceFile: options.sourceFile,
    })
  }

  const layout = sawSection ? 'sectioned' : sawDebitCredit ? 'debit-credit' : columns ? 'amount-balance' : 'unknown'
  const warnings: string[] = []
  if (transactions.length === 0) {
    warnings.push('Text was found, but no transaction rows could be reconstructed from the statement layout.')
  }

  return {
    kind: transactions.length === 0 ? 'no-transactions' : 'ok',
    sourceFile: options.sourceFile,
    pageCount: options.pageCount,
    rawCharCount,
    openingBalance,
    closingBalance,
    period,
    transactions,
    warnings,
    layout,
    detectedColumns,
    dateFormatPattern,
  }
}
