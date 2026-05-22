import { useState, useCallback } from 'react'
import { DailyEntry } from '../types'
import { generateSampleData } from '../utils/sampleData'

const STORAGE_KEY = 'sg_entries'

function loadEntries(): DailyEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as DailyEntry[]
  } catch {}
  const sample = generateSampleData()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sample))
  return sample
}

function saveEntries(entries: DailyEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function useEntries() {
  const [entries, setEntries] = useState<DailyEntry[]>(loadEntries)

  const addEntry = useCallback((entry: DailyEntry) => {
    setEntries(prev => {
      const updated = [...prev.filter(e => e.id !== entry.id), entry]
      saveEntries(updated)
      return updated
    })
  }, [])

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => {
      const updated = prev.filter(e => e.id !== id)
      saveEntries(updated)
      return updated
    })
  }, [])

  const importEntries = useCallback((incoming: Partial<DailyEntry>[]) => {
    setEntries(prev => {
      const merged = [...prev]
      incoming.forEach(raw => {
        if (!raw.date) return
        const id = `import-${raw.date}`
        const idx = merged.findIndex(e => e.date === raw.date)
        const entry: DailyEntry = {
          id,
          date: raw.date!,
          openingBalance: raw.openingBalance ?? 0,
          incomingAmount: raw.incomingAmount ?? 0,
          outgoingExpenses: raw.outgoingExpenses ?? 0,
          cogs: raw.cogs ?? 0,
          channelSales: raw.channelSales ?? {
            DF_AMZ_PO: 0, FK_PO: 0, Katana_Site: 0, Offline: 0, Badpeople_Site: 0,
          },
          notes: raw.notes ?? '',
        }
        if (idx >= 0) merged[idx] = entry
        else merged.push(entry)
      })
      saveEntries(merged)
      return merged
    })
  }, [])

  const clearAll = useCallback(() => {
    setEntries([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { entries, addEntry, deleteEntry, importEntries, clearAll }
}
