import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'

const PAGE_WIDTH = 612
const PAGE_HEIGHT = 792

interface SampleRow {
  date: string
  description: string
  amount: string
  balance: string
}

function drawText(page: PDFPage, font: PDFFont, text: string, x: number, y: number, size = 10) {
  page.drawText(text, { x, y, size, font, color: rgb(0.12, 0.14, 0.18) })
}

function drawHeaderBar(page: PDFPage, font: PDFFont, title: string, subtitle: string) {
  page.drawRectangle({ x: 0, y: 742, width: PAGE_WIDTH, height: 50, color: rgb(0.08, 0.22, 0.36) })
  page.drawText(title, { x: 40, y: 764, size: 16, font, color: rgb(1, 1, 1) })
  page.drawText(subtitle, { x: 40, y: 748, size: 9, font, color: rgb(0.85, 0.9, 0.95) })
}

function drawColumns(page: PDFPage, font: PDFFont, y: number) {
  drawText(page, font, 'DATE', 40, y, 9)
  drawText(page, font, 'DESCRIPTION', 110, y, 9)
  drawText(page, font, 'AMOUNT', 400, y, 9)
  drawText(page, font, 'BALANCE', 500, y, 9)
  page.drawLine({
    start: { x: 40, y: y - 4 },
    end: { x: 572, y: y - 4 },
    thickness: 0.6,
    color: rgb(0.55, 0.58, 0.62),
  })
}

function drawRows(page: PDFPage, font: PDFFont, rows: SampleRow[], startY: number): number {
  let y = startY
  for (const row of rows) {
    drawText(page, font, row.date, 40, y)
    drawText(page, font, row.description, 110, y)
    drawText(page, font, row.amount, 400, y)
    drawText(page, font, row.balance, 500, y)
    y -= 18
  }
  return y
}

export async function generateChasePersonalSample(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)

  drawHeaderBar(page, bold, 'CHASE', 'Personal Checking Statement  ·  Synthetic sample, not a real account')
  drawText(page, font, 'JPMorgan Chase Bank, N.A.', 40, 720)
  drawText(page, font, 'Account Number: ****4521', 40, 706)
  drawText(page, font, 'Statement Period: January 1, 2026 through January 31, 2026', 40, 692)
  drawText(page, bold, 'Beginning Balance', 40, 664)
  drawText(page, bold, '$2,450.18', 500, 664)
  drawColumns(page, bold, 636)

  const rows: SampleRow[] = [
    { date: '01/03', description: 'Direct Deposit ACME PAYROLL', amount: '3,200.00', balance: '5,650.18' },
    { date: '01/05', description: 'POS DEBIT STARBUCKS #1842', amount: '-6.45', balance: '5,643.73' },
    { date: '01/08', description: 'ONLINE TRANSFER TO SAVINGS', amount: '-500.00', balance: '5,143.73' },
    { date: '01/12', description: 'CHECK 1042', amount: '-120.00', balance: '5,023.73' },
    { date: '01/18', description: 'UTILITY PAYMENT CITY WATER', amount: '-84.20', balance: '4,939.53' },
    { date: '01/22', description: 'ATM WITHDRAWAL MAIN ST', amount: '-100.00', balance: '4,839.53' },
    { date: '01/28', description: 'INTEREST PAYMENT', amount: '1.12', balance: '4,840.65' },
  ]
  drawRows(page, font, rows, 616)
  drawText(page, bold, 'Ending Balance', 40, 470)
  drawText(page, bold, '$4,840.65', 500, 470)
  drawText(page, font, 'Dates on this sample omit the year, matching a common Chase personal layout.', 40, 440, 8)

  return doc.save()
}

export async function generateBusinessCheckingSample(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)

  drawHeaderBar(page, bold, 'NORTHLINE BUSINESS', 'Business Checking Statement  ·  Synthetic sample, not a real account')
  drawText(page, font, 'Account Number: ****8830', 40, 720)
  drawText(page, font, 'Statement Period: March 1, 2026 through March 31, 2026', 40, 706)
  drawText(page, bold, 'Opening Balance', 40, 678)
  drawText(page, bold, '$8,200.00', 500, 678)

  drawText(page, bold, 'DEPOSITS AND ADDITIONS', 40, 650)
  drawColumns(page, bold, 632)
  let y = drawRows(
    page,
    font,
    [
      { date: '03/04/2026', description: 'ACH CREDIT CLIENT PAYMENT', amount: '4,500.00', balance: '12,700.00' },
      { date: '03/11/2026', description: 'WIRE IN NORTHWIND LLC', amount: '2,100.00', balance: '14,800.00' },
      { date: '03/19/2026', description: 'MOBILE DEPOSIT CHECK', amount: '850.00', balance: '15,650.00' },
    ],
    612,
  )

  y -= 10
  drawText(page, bold, 'ELECTRONIC WITHDRAWALS', 40, y)
  y -= 18
  drawColumns(page, bold, y)
  y -= 20
  y = drawRows(
    page,
    font,
    [
      { date: '03/06/2026', description: 'ACH DEBIT OFFICE RENT', amount: '1,200.00', balance: '14,450.00' },
      { date: '03/14/2026', description: 'ACH DEBIT PAYROLL TAX', amount: '640.25', balance: '13,809.75' },
      { date: '03/22/2026', description: 'CARD PURCHASE OFFICE SUPPLY', amount: '89.00', balance: '13,720.75' },
    ],
    y,
  )

  y -= 10
  drawText(page, bold, 'FEES', 40, y)
  y -= 18
  drawColumns(page, bold, y)
  y -= 20
  drawRows(page, font, [{ date: '03/31/2026', description: 'MONTHLY SERVICE FEE', amount: '15.00', balance: '13,705.75' }], y)

  drawText(page, bold, 'Closing Balance', 40, 360)
  drawText(page, bold, '$13,705.75', 500, 360)
  drawText(page, font, 'Grouped sections are typical of business checking statements.', 40, 332, 8)

  return doc.save()
}

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

export async function generateScannedSample(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  const pngBytes = Uint8Array.from(atob(TINY_PNG_BASE64), (char) => char.charCodeAt(0))
  const image = await doc.embedPng(pngBytes)
  page.drawImage(image, { x: 40, y: 80, width: 532, height: 640 })
  return doc.save()
}

export const SAMPLE_FILES = {
  chase: {
    id: 'chase',
    label: 'Chase-style personal checking',
    fileName: 'chase-personal-sample.pdf',
    generate: generateChasePersonalSample,
  },
  business: {
    id: 'business',
    label: 'Business checking with grouped sections',
    fileName: 'business-checking-sample.pdf',
    generate: generateBusinessCheckingSample,
  },
} as const
