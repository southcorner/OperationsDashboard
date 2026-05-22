import React, { useState } from 'react'
import { format } from 'date-fns'
import { Plus, Upload, FileDown, Trash2 } from 'lucide-react'
import { DailyEntry, ChannelSales, SalesChannel, CHANNEL_LABELS } from '../types'
import { formatCurrency } from '../utils/calculations'
import { parseExcelFile, getExcelTemplate } from '../utils/excel'

interface Props {
  entries: DailyEntry[]
  onAdd: (entry: DailyEntry) => void
  onDelete: (id: string) => void
  onImport: (entries: Partial<DailyEntry>[]) => void
}

const EMPTY_CHANNELS: ChannelSales = {
  DF_AMZ_PO: 0,
  FK_PO: 0,
  Katana_Site: 0,
  Offline: 0,
  Badpeople_Site: 0,
}

function emptyForm() {
  return {
    date: format(new Date(), 'yyyy-MM-dd'),
    openingBalance: '',
    incomingAmount: '',
    outgoingExpenses: '',
    cogs: '',
    channelSales: { ...EMPTY_CHANNELS } as Record<SalesChannel, string | number>,
    notes: '',
  }
}

export function DailyEntryPage({ entries, onAdd, onDelete, onImport }: Props) {
  const [form, setForm] = useState(emptyForm())
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [importing, setImporting] = useState(false)

  function setField(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function setChannel(ch: SalesChannel, value: string) {
    setForm(f => ({
      ...f,
      channelSales: { ...f.channelSales, [ch]: value },
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!form.date) { setError('Date is required.'); return }

    const entry: DailyEntry = {
      id: `entry-${form.date}`,
      date: form.date,
      openingBalance: Number(form.openingBalance) || 0,
      incomingAmount: Number(form.incomingAmount) || 0,
      outgoingExpenses: Number(form.outgoingExpenses) || 0,
      cogs: Number(form.cogs) || 0,
      channelSales: {
        DF_AMZ_PO: Number(form.channelSales.DF_AMZ_PO) || 0,
        FK_PO: Number(form.channelSales.FK_PO) || 0,
        Katana_Site: Number(form.channelSales.Katana_Site) || 0,
        Offline: Number(form.channelSales.Offline) || 0,
        Badpeople_Site: Number(form.channelSales.Badpeople_Site) || 0,
      },
      notes: form.notes,
    }

    onAdd(entry)
    setForm(emptyForm())
    setSuccess('Entry saved!')
    setTimeout(() => setSuccess(''), 3000)
  }

  async function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const data = await parseExcelFile(file)
      onImport(data)
      setSuccess(`Imported ${data.length} entries.`)
      setTimeout(() => setSuccess(''), 3000)
    } catch {
      setError('Failed to parse file. Ensure it matches the template format.')
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Daily Entry</h1>
        <div className="flex gap-2">
          <button
            onClick={getExcelTemplate}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
          >
            <FileDown size={15} /> Template
          </button>
          <label className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 cursor-pointer">
            <Upload size={15} />
            {importing ? 'Importing…' : 'Import Excel'}
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileImport} />
          </label>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Plus size={16} className="text-indigo-500" /> Add / Update Entry
        </h2>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
        {success && <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">{success}</div>}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Date *</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setField('date', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Opening Balance (₹)</label>
            <input
              type="number"
              value={form.openingBalance}
              onChange={e => setField('openingBalance', e.target.value)}
              placeholder="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Incoming Amount (₹)</label>
            <input
              type="number"
              value={form.incomingAmount}
              onChange={e => setField('incomingAmount', e.target.value)}
              placeholder="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Outgoing / Expenses (₹)</label>
            <input
              type="number"
              value={form.outgoingExpenses}
              onChange={e => setField('outgoingExpenses', e.target.value)}
              placeholder="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">COGS (₹)</label>
            <input
              type="number"
              value={form.cogs}
              onChange={e => setField('cogs', e.target.value)}
              placeholder="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>

        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Sales by Channel (₹)</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => (
              <div key={ch}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{CHANNEL_LABELS[ch]}</label>
                <input
                  type="number"
                  value={form.channelSales[ch]}
                  onChange={e => setChannel(ch, e.target.value)}
                  placeholder="0"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
          <input
            type="text"
            value={form.notes}
            onChange={e => setField('notes', e.target.value)}
            placeholder="Optional notes…"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus size={16} /> Save Entry
        </button>
      </form>

      {/* Entry Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">All Entries ({sorted.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Opening Bal.</th>
                <th className="px-4 py-3 text-right">Incoming</th>
                <th className="px-4 py-3 text-right">Outgoing</th>
                <th className="px-4 py-3 text-right">COGS</th>
                <th className="px-4 py-3 text-right">Total Sales</th>
                <th className="px-4 py-3 text-left">Notes</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sorted.map(e => {
                const totalSales = Object.values(e.channelSales).reduce((a, b) => a + b, 0)
                return (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{e.date}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(e.openingBalance)}</td>
                    <td className="px-4 py-3 text-right text-emerald-600 font-medium">{formatCurrency(e.incomingAmount)}</td>
                    <td className="px-4 py-3 text-right text-red-500">{formatCurrency(e.outgoingExpenses)}</td>
                    <td className="px-4 py-3 text-right text-orange-500">{formatCurrency(e.cogs)}</td>
                    <td className="px-4 py-3 text-right text-indigo-600 font-medium">{formatCurrency(totalSales)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs max-w-[150px] truncate">{e.notes}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onDelete(e.id)}
                        className="text-gray-300 hover:text-red-400 transition-colors"
                        title="Delete entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {sorted.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">No entries yet. Add one above or import from Excel.</div>
          )}
        </div>
      </div>
    </div>
  )
}
