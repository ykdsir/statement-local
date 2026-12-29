import { NavLink, Outlet } from 'react-router-dom'
import { appPath } from '../config/site'
import { FEATURE_REQUEST_URL, LAYOUT_ISSUE_URL } from '../lib/diagnostic'
import { SupportedDirectory } from './SupportedDirectory'

export function Layout() {
  return (
    <div className="page">
      <header className="site-header">
        <NavLink to="/" className="brand">
          Statement Local
        </NavLink>
        <nav aria-label="Primary">
          <NavLink to="/">Converter</NavLink>
          <NavLink to="/banks/chase-statement-to-csv">Chase</NavLink>
          <NavLink to="/convert/bank-statement-pdf-to-excel">Excel</NavLink>
          <NavLink to="/convert/bank-statement-pdf-to-quickbooks-csv">QuickBooks</NavLink>
          <a href={`${appPath('/')}#supported`}>All banks</a>
        </nav>
      </header>
      <Outlet />
      <footer className="site-footer">
        <SupportedDirectory compact />
        <p>Statement Local converts bank statement PDFs in your browser. Files never leave this device.</p>
        <p className="footer-disclaimer">
          Statement Local performs browser-only file formatting and does not provide tax, legal, or
          accounting advice. Always verify exported figures against your original bank statement before
          importing.
        </p>
        <p className="footer-feedback">
          <a href={LAYOUT_ISSUE_URL} target="_blank" rel="noopener noreferrer">
            Report a layout issue
          </a>
          <span aria-hidden="true"> · </span>
          <a href={FEATURE_REQUEST_URL} target="_blank" rel="noopener noreferrer">
            Request a bank / feature
          </a>
        </p>
      </footer>
    </div>
  )
}
