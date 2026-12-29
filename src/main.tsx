import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadAnalytics } from './config/analytics'
import './index.css'
import App from './App.tsx'

loadAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
