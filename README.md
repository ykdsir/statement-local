# Statement Local

Browser-local bank statement PDF to CSV/Excel converter. Parsing, editing, running-balance checks, and export all run on the visitor's device. No conversion backend and no file uploads.

**Live site:** [https://ykdsir.github.io/statement-local/](https://ykdsir.github.io/statement-local/)

## Features

- Drag-and-drop or file picker for text-based statement PDFs
- Synthetic Chase-style personal and business checking samples
- Coordinate-aware extraction with `pdfjs-dist`
- Editable preview and running-balance reconciliation
- Free CSV and QuickBooks CSV export; Pro unlock for batch merge and `.xlsx`
- Data-driven landing pages for major banks and export formats

## Scripts

```bash
npm install
npm test
npm run dev
npm run build
npm run preview
```

See `MAINTENANCE.md` for landing pages, sitemap generation, Cloudflare Pages deploys, and checkout setup.

## Privacy

Open DevTools → Network, convert a statement, and confirm that no request contains the PDF or extracted transactions.
