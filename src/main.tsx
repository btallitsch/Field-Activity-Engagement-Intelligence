import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from '@/App'
import '@/index.css'
import { ensureSeeded } from '@/services/storageService'

// Seed localStorage with demo data on first run
ensureSeeded()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
