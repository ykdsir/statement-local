import type { FaqItem } from '../content/faq.ts'
import { HOME_FAQ } from '../content/faq.ts'

export type LandingKind = 'bank' | 'format'

export interface LandingPage {
  slug: string
  path: string
  kind: LandingKind
  name: string
  navLabel: string
  title: string
  description: string
  heading: string
  intro: string
  stepsTitle: string
  steps: string[]
  notesTitle: string
  notes: string[]
  faq: FaqItem[]
}

export interface SeoPage {
  path: string
  title: string
  description: string
  faq: FaqItem[]
}

export const HOME_SEO: SeoPage = {
  path: '/',
  title: 'Bank Statement PDF to CSV Converter — Private & Local | Statement Local',
  description:
    'Convert bank statement PDFs to CSV or Excel in your browser. Files never leave your device. Edit transactions, verify running balances, and download locally.',
  faq: HOME_FAQ,
}

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: 'chase',
    path: '/banks/chase-statement-to-csv',
    kind: 'bank',
    name: 'Chase',
    navLabel: 'Chase',
    title: 'Chase Statement to CSV — Convert PDF Locally | Statement Local',
    description:
      'Convert a Chase checking statement PDF to CSV in your browser. Handles personal layouts with year-less dates and business statements with grouped sections. Files never leave your device.',
    heading: 'Chase statement PDF to CSV',
    intro:
      'Drop a Chase personal or business checking PDF below. Conversion stays on this device, then you can edit rows and download a CSV.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in at chase.com and open Statements & documents.',
      'Choose the checking account and statement month.',
      'Download the PDF, then drop it into the converter on this page.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Personal checking statements usually show Date, Description, Amount, and Balance. Row dates are often MM/DD without a year; the statement period supplies the year.',
      'Business checking statements often group activity under Deposits and Additions, Electronic Withdrawals, Checks, and Fees. Those section titles are preserved in the export.',
      'If a description wraps onto a second line, the parser appends it to the previous transaction.',
    ],
    faq: [
      {
        question: 'Where do I download a Chase statement PDF?',
        answer:
          'Sign in to chase.com, open Statements & documents, choose the account and month, then download the PDF. Convert that file here.',
      },
      {
        question: 'Why do Chase personal statements omit the year on each row?',
        answer:
          'Many Chase personal checking PDFs print dates as MM/DD. This converter reads the statement period and fills in the year automatically.',
      },
      {
        question: 'How are Chase business checking statements different?',
        answer:
          'Business statements often group activity into sections such as Deposits and Additions, Electronic Withdrawals, and Fees. The parser keeps those section labels in the export.',
      },
    ],
  },
  {
    slug: 'bofa',
    path: '/banks/bank-of-america-statement-to-csv',
    kind: 'bank',
    name: 'Bank of America',
    navLabel: 'Bank of America',
    title: 'Bank of America Statement to CSV — Local PDF Converter | Statement Local',
    description:
      'Convert a Bank of America statement PDF to CSV without uploading the file. Edit extracted rows, check running balances, and download locally.',
    heading: 'Bank of America statement PDF to CSV',
    intro:
      'Convert a Bank of America checking or savings PDF in the browser. No account connection and no file upload.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in to Bank of America Online Banking.',
      'Open Statements & Documents and select the account.',
      'Download the monthly PDF and drop it into the converter above.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Many Bank of America statements use Date, Description, Amount, and Balance columns.',
      'Some periods split deposits and withdrawals. If a value looks shifted, correct it in the editable preview before export.',
      'Beginning and ending balances are used for the opening and closing checks when they appear on the PDF.',
    ],
    faq: [
      {
        question: 'Where do I download a Bank of America statement PDF?',
        answer:
          'Sign in, open Statements & Documents, select the account and period, then download the PDF statement.',
      },
      {
        question: 'What layout does Bank of America usually use?',
        answer:
          'Personal statements commonly list Date, Description, Amount, and Balance. Some statements split deposits and withdrawals. Review the editable table if a column lands in the wrong field.',
      },
    ],
  },
  {
    slug: 'wells',
    path: '/banks/wells-fargo-statement-to-csv',
    kind: 'bank',
    name: 'Wells Fargo',
    navLabel: 'Wells Fargo',
    title: 'Wells Fargo Statement to CSV — Private PDF Converter | Statement Local',
    description:
      'Turn a Wells Fargo statement PDF into CSV in your browser. Supports debit and credit columns, running-balance checks, and local download.',
    heading: 'Wells Fargo statement PDF to CSV',
    intro:
      'Use the same local converter for a Wells Fargo PDF. Review debit and credit columns, then export CSV without sending the statement anywhere.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in to Wells Fargo Online.',
      'Open Statements & Documents and pick the account and month.',
      'Download the PDF statement and convert it on this page.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Wells Fargo statements often separate deposits/credits from withdrawals/debits.',
      'A running balance may appear on each row or only as a daily ending balance. Rows without a balance still export; the checker skips those balance comparisons.',
      'Correct any extraction mistakes in the table before you download.',
    ],
    faq: [
      {
        question: 'Where do I download a Wells Fargo statement PDF?',
        answer:
          'Sign in, open Statements & Documents, choose the account, and download the monthly PDF.',
      },
      {
        question: 'Does Wells Fargo use separate debit and credit columns?',
        answer:
          'Many Wells Fargo statements show deposits/credits and withdrawals/debits in separate columns. The converter maps those columns into a signed Amount field and keeps Debit and Credit in the export.',
      },
    ],
  },
  {
    slug: 'citi',
    path: '/banks/citibank-statement-to-csv',
    kind: 'bank',
    name: 'Citibank',
    navLabel: 'Citibank',
    title: 'Citibank Statement to CSV — Convert Citi PDF Locally | Statement Local',
    description:
      'Convert a Citibank checking or credit card statement PDF to CSV in your browser. Review extracted rows, check balances, and download without uploading the file.',
    heading: 'Citibank statement PDF to CSV',
    intro:
      'Drop a Citi checking or card statement PDF below. The converter reads text coordinates locally and builds an editable table.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in at citi.com and open Statements.',
      'Choose the account and statement period.',
      'Download the PDF, then drop it into the converter on this page.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Citi checking statements often use Date, Description, Withdrawals, Deposits, and Balance columns.',
      'Credit card statements list purchases, payments, and credits. Payments and credits should land as positive amounts after review.',
      'Some Citi PDFs wrap merchant names onto a second line. Check the description field before export.',
    ],
    faq: [
      {
        question: 'Where do I download a Citibank statement PDF?',
        answer: 'Sign in to citi.com, open Statements, choose the account and period, then download the PDF.',
      },
      {
        question: 'Can I convert a Citi credit card statement?',
        answer:
          'Yes, if the PDF contains extractable text. Card statements may not include a checking-style running balance on every row; those rows still export.',
      },
    ],
  },
  {
    slug: 'capital-one',
    path: '/banks/capital-one-statement-to-csv',
    kind: 'bank',
    name: 'Capital One',
    navLabel: 'Capital One',
    title: 'Capital One Statement to CSV — Local PDF Converter | Statement Local',
    description:
      'Convert a Capital One bank or card statement PDF to CSV without uploading it. Edit rows, verify balances where present, and download locally.',
    heading: 'Capital One statement PDF to CSV',
    intro:
      'Convert a Capital One 360 or card statement PDF on this device. No bank login is required on this site.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in to Capital One online or mobile web.',
      'Open Statements or Documents and select the account.',
      'Download the PDF statement and convert it here.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Capital One 360 checking statements commonly list Date, Description, Amount, and Balance.',
      'Card statements may show credits and payments with opposite signs from checking deposits. Confirm the signed Amount column before export.',
      'If a statement is image-only, this version shows a scanned-PDF notice because OCR is not included.',
    ],
    faq: [
      {
        question: 'Where do I download a Capital One statement PDF?',
        answer: 'Sign in, open Statements or Documents, choose the account and month, then download the PDF.',
      },
      {
        question: 'Does this work for Capital One 360 checking?',
        answer:
          'Yes for text-based PDFs. The converter looks for date, description, amount, and balance columns and lets you correct any row before download.',
      },
    ],
  },
  {
    slug: 'amex',
    path: '/banks/amex-statement-to-csv',
    kind: 'bank',
    name: 'American Express',
    navLabel: 'Amex',
    title: 'Amex Statement to CSV — Convert American Express PDF Locally | Statement Local',
    description:
      'Convert an American Express statement PDF to CSV in your browser. Extract charges, payments, and credits locally, then download a spreadsheet file.',
    heading: 'American Express statement PDF to CSV',
    intro:
      'Drop an Amex statement PDF below. Card activity is extracted on this device so you can edit rows and export CSV.',
    stepsTitle: 'How to download the PDF',
    steps: [
      'Sign in at americanexpress.com.',
      'Open Statements & Activity and choose the billing period.',
      'Download the PDF statement and drop it into the converter.',
    ],
    notesTitle: 'Layout notes',
    notes: [
      'Amex statements usually list Date, Description, and Amount. A running checking balance is often absent.',
      'Payments and credits reduce the card balance and should be reviewed as signed amounts before export.',
      'Additional cardmember sections can repeat headers. The parser continues reading rows after each header.',
    ],
    faq: [
      {
        question: 'Where do I download an American Express statement PDF?',
        answer:
          'Sign in, open Statements & Activity, select the billing period, and download the PDF statement.',
      },
      {
        question: 'Will every Amex row have a running balance?',
        answer:
          'Often no. Card statements may omit a per-row balance. Those transactions still export; the balance checker skips rows without a balance.',
      },
    ],
  },
  {
    slug: 'pdf-to-excel',
    path: '/convert/bank-statement-pdf-to-excel',
    kind: 'format',
    name: 'PDF to Excel',
    navLabel: 'PDF to Excel',
    title: 'Bank Statement PDF to Excel — Local .xlsx Converter | Statement Local',
    description:
      'Convert a bank statement PDF to Excel in your browser. Preview and edit rows for free, then unlock Pro for a local .xlsx download. Files never leave your device.',
    heading: 'Bank statement PDF to Excel',
    intro:
      'Use the local converter to extract transactions, then download an Excel workbook. Free conversion includes CSV; .xlsx export is a Pro feature.',
    stepsTitle: 'How to convert to Excel',
    steps: [
      'Download a text-based statement PDF from your bank.',
      'Drop the PDF into the converter and review the editable table.',
      'Unlock Pro, then click Download Excel to save a local .xlsx file.',
    ],
    notesTitle: 'Format notes',
    notes: [
      'The workbook includes Date, Description, Amount, Debit, Credit, Balance, Section, and Source File columns.',
      'Amounts are stored as numbers so Excel can sum them without extra cleanup.',
      'Batch merge of several statements into one workbook is also a Pro feature.',
    ],
    faq: [
      {
        question: 'Is Excel export free?',
        answer:
          'CSV download is free. Excel (.xlsx) export and multi-statement merge are Pro features unlocked with a one-time $9 license.',
      },
      {
        question: 'Does the Excel file get created on a server?',
        answer: 'No. The .xlsx file is generated in your browser after the PDF is parsed locally.',
      },
    ],
  },
  {
    slug: 'pdf-to-quickbooks-csv',
    path: '/convert/bank-statement-pdf-to-quickbooks-csv',
    kind: 'format',
    name: 'PDF to QuickBooks CSV',
    navLabel: 'QuickBooks CSV',
    title: 'Bank Statement PDF to QuickBooks CSV — Local Converter | Statement Local',
    description:
      'Convert a bank statement PDF to a QuickBooks-ready CSV with Date, Description, and Amount columns. Parsing and export stay in your browser.',
    heading: 'Bank statement PDF to QuickBooks CSV',
    intro:
      'Extract transactions locally, review the table, then download a 3-column CSV that matches a common QuickBooks bank-upload layout.',
    stepsTitle: 'How to convert for QuickBooks',
    steps: [
      'Download the monthly statement PDF from your bank.',
      'Convert it here and correct any dates, descriptions, or amounts.',
      'Click Download QuickBooks CSV and import the file in QuickBooks.',
    ],
    notesTitle: 'Format notes',
    notes: [
      'The QuickBooks CSV uses Date, Description, and Amount. Dates are exported as MM/DD/YYYY.',
      'Amount is signed: deposits and credits are positive, withdrawals and charges are negative.',
      'QuickBooks import mapping can vary by product. If your company file expects separate Debit and Credit columns, use the standard CSV and remap on import.',
    ],
    faq: [
      {
        question: 'What columns are in the QuickBooks CSV?',
        answer: 'Date, Description, and Amount. Amount is signed so deposits are positive and withdrawals are negative.',
      },
      {
        question: 'Is the QuickBooks CSV download free?',
        answer: 'Yes. QuickBooks CSV is a free export. Excel (.xlsx) and batch merge remain Pro features.',
      },
    ],
  },
]

export function getLandingPage(path: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.path === path)
}

export function getSeoPages(): SeoPage[] {
  return [
    HOME_SEO,
    ...LANDING_PAGES.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      faq: page.faq,
    })),
  ]
}

export function getSitemapPaths(): string[] {
  return getSeoPages().map((page) => page.path)
}
