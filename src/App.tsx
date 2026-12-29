import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ROUTER_BASENAME } from './config/site'
import { LANDING_PAGES } from './data/landingPages'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          {LANDING_PAGES.map((page) => (
            <Route key={page.path} path={page.path} element={<LandingPage />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
