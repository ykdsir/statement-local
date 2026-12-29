export interface FaqItem {
  question: string
  answer: string
}

export const HOME_FAQ: FaqItem[] = [
  {
    question: 'Does this bank statement converter upload my PDF?',
    answer:
      'No. Parsing, editing, balance checks, and CSV or Excel export all run in your browser. The PDF never leaves your device.',
  },
  {
    question: 'Can I convert a scanned bank statement?',
    answer:
      'Not in this version. If the PDF is image-only, the converter shows a clear notice that OCR is not supported yet.',
  },
  {
    question: 'What is free and what is Pro?',
    answer:
      'Free conversion covers one statement at a time, inline editing, running-balance checks, CSV download, and QuickBooks-style CSV. Pro unlocks multi-statement batch merge and Excel (.xlsx) export with a one-time $9 license.',
  },
  {
    question: 'How do I verify that nothing was uploaded?',
    answer:
      'Open your browser DevTools, go to the Network tab, convert a statement, and confirm that no request contains the PDF bytes or extracted transactions.',
  },
]
