import { NavLink, Outlet } from 'react-router-dom'
import { appPath } from '../config/site'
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
      </footer>
    </div>
  )
}
