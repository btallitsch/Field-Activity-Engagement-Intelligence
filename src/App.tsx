import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DashboardPage } from '@/pages/DashboardPage'
import { VisitsPage } from '@/pages/VisitsPage'
import { AccountsPage } from '@/pages/AccountsPage'
import { IntelligencePage } from '@/pages/IntelligencePage'
import { ReportsPage } from '@/pages/ReportsPage'
import { SettingsPage } from '@/pages/SettingsPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/visits" element={<VisitsPage />} />
        <Route path="/accounts" element={<AccountsPage />} />
        <Route path="/intelligence" element={<IntelligencePage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  )
}
