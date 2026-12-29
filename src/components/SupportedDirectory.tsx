import { Link } from 'react-router-dom'
import { LANDING_PAGES } from '../data/landingPages'

export function SupportedDirectory({ compact = false }: { compact?: boolean }) {
  const banks = LANDING_PAGES.filter((page) => page.kind === 'bank')
  const formats = LANDING_PAGES.filter((page) => page.kind === 'format')

  return (
    <section className={compact ? 'directory compact' : 'panel directory'} id="supported">
      <h2>Supported Banks & Formats</h2>
      <div className="directory-grid">
        <div>
          <h3>Banks</h3>
          <ul>
            {banks.map((page) => (
              <li key={page.path}>
                <Link to={page.path}>{page.name} statement to CSV</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Formats</h3>
          <ul>
            {formats.map((page) => (
              <li key={page.path}>
                <Link to={page.path}>{page.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
