import { Link, useLocation } from 'react-router-dom'
import { Converter } from '../components/Converter'
import { FaqList } from '../components/FaqList'
import { SeoHead } from '../components/SeoHead'
import { getLandingPage } from '../data/landingPages'

export function LandingPage() {
  const location = useLocation()
  const page = getLandingPage(location.pathname)

  if (!page) {
    return (
      <main className="panel">
        <h1>Guide not found</h1>
        <p>
          <Link to="/">Return to the converter</Link>
        </p>
      </main>
    )
  }

  return (
    <main>
      <SeoHead title={page.title} description={page.description} path={page.path} faq={page.faq} />
      <section className="hero compact">
        <p className="eyebrow">{page.name}</p>
        <h1>{page.heading}</h1>
        <p className="lede">{page.intro}</p>
      </section>

      <Converter />

      <section className="panel">
        <h2>{page.stepsTitle}</h2>
        <ol>
          {page.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h2>{page.notesTitle}</h2>
        <ul>
          {page.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>FAQ</h2>
        <FaqList items={page.faq} />
      </section>
    </main>
  )
}
