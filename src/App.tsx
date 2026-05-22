import React, { useState } from 'react'
import { Sidebar, Page } from './components/Sidebar'
import { Dashboard } from './pages/Dashboard'
import { DailyEntryPage } from './pages/DailyEntry'
import { Reports } from './pages/Reports'
import { useEntries } from './hooks/useEntries'

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const { entries, addEntry, deleteEntry, importEntries } = useEntries()

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar current={page} onChange={setPage} />
      <main className="flex-1 p-6 overflow-auto">
        {page === 'dashboard' && <Dashboard entries={entries} />}
        {page === 'entry' && (
          <DailyEntryPage
            entries={entries}
            onAdd={addEntry}
            onDelete={deleteEntry}
            onImport={importEntries}
          />
        )}
        {page === 'reports' && <Reports entries={entries} />}
      </main>
    </div>
  )
}
