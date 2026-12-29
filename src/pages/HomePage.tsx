import { Converter } from '../components/Converter'
import { FaqList } from '../components/FaqList'
import { SeoHead } from '../components/SeoHead'
import { SupportedDirectory } from '../components/SupportedDirectory'
import { HOME_SEO } from '../data/landingPages'

export function HomePage() {
  return (
    <main>
      <SeoHead title={HOME_SEO.title} description={HOME_SEO.description} path={HOME_SEO.path} faq={HOME_SEO.faq} />
      <section className="hero">
        <p className="eyebrow">100% browser-local</p>
        <h1>Bank statement PDF to CSV, without uploading the file</h1>
        <p className="lede">
          Convert checking and business statements into a clean spreadsheet. Parsing, running-balance
          checks, and export all happen on your device.
        </p>
      </section>

      <Converter />

      <section className="panel" id="verify-zero-uploads">
        <h2>Verify zero uploads</h2>
        <ol>
          <li>Open your browser DevTools. In Chrome or Edge, press F12 or Ctrl+Shift+I.</li>
          <li>Switch to the Network tab and keep it recording.</li>
          <li>Drop a statement PDF or load a sample, then download the CSV.</li>
          <li>
            Confirm that no request contains the PDF, account numbers, or extracted transactions. You
            should only see the app’s own scripts and assets load.
          </li>
        </ol>
        <p>
          If a conversion tool posts the file to a server, that upload appears as a POST or PUT with a
          large payload. This app has no conversion backend, so that request never occurs.
        </p>
      </section>

      <section className="panel">
        <h2>Free and Pro</h2>
        <div className="plan-grid">
          <article>
            <h3>Free</h3>
            <p>No sign-up and no daily cap. Convert one statement, edit the table, check balances, and download CSV or QuickBooks CSV.</p>
          </article>
          <article>
            <h3>Pro</h3>
            <p>One-time $9 license. Merge several statements into one export and download Excel (.xlsx).</p>
          </article>
        </div>
      </section>

      <SupportedDirectory />

      <section className="panel">
        <h2>FAQ</h2>
        <FaqList items={HOME_SEO.faq} />
      </section>
    </main>
  )
}
