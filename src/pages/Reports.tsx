import React, { useMemo, useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, parseISO } from 'date-fns'
import { FileDown, FileSpreadsheet } from 'lucide-react'
import { DailyEntry, SalesChannel, CHANNEL_LABELS, CHANNEL_COLORS } from '../types'
import { formatCurrency, formatCompact, aggregateChannelSales } from '../utils/calculations'
import { exportToExcel } from '../utils/excel'
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line,
} from 'recharts'

interface Props {
  entries: DailyEntry[]
}

export function Reports({ entries }: Props) {
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'))

  const monthEntries = useMemo(() => {
    const [y, m] = month.split('-').map(Number)
    const start = format(startOfMonth(new Date(y, m - 1)), 'yyyy-MM-dd')
    const end = format(endOfMonth(new Date(y, m - 1)), 'yyyy-MM-dd')
    return entries
      .filter(e => e.date >= start && e.date <= end)
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [entries, month])

  const totalIncoming = monthEntries.reduce((s, e) => s + e.incomingAmount, 0)
  const totalOutgoing = monthEntries.reduce((s, e) => s + e.outgoingExpenses, 0)
  const totalCOGS = monthEntries.reduce((s, e) => s + e.cogs, 0)
  const totalSales = monthEntries.reduce(
    (s, e) => s + Object.values(e.channelSales).reduce((a, b) => a + b, 0), 0
  )
  const grossProfit = totalSales - totalCOGS
  const netCashFlow = totalIncoming - totalOutgoing - totalCOGS
  const openingBalance = monthEntries[0]?.openingBalance ?? 0
  const closingBalance = monthEntries.length > 0
    ? monthEntries[monthEntries.length - 1].openingBalance
      + monthEntries[monthEntries.length - 1].incomingAmount
      - monthEntries[monthEntries.length - 1].outgoingExpenses
      - monthEntries[monthEntries.length - 1].cogs
    : 0

  const channelTotals = useMemo(() => aggregateChannelSales(monthEntries), [monthEntries])

  const tooltipStyle = {
    backgroundColor: '#1e293b',
    border: 'none',
    borderRadius: '8px',
    color: '#f1f5f9',
    fontSize: 12,
  }

  const cumulativeData = useMemo(() => {
    let cum = 0
    return monthEntries.map(e => {
      cum += e.incomingAmount - e.outgoingExpenses - e.cogs
      return {
        date: format(parseISO(e.date), 'dd'),
        NetFlow: e.incomingAmount - e.outgoingExpenses - e.cogs,
        Cumulative: cum,
      }
    })
  }, [monthEntries])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Monthly Report</h1>
        <div className="flex gap-2 flex-wrap">
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            onClick={() => exportToExcel(monthEntries, `SpaceGoods_${month}.xlsx`)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
          >
            <FileSpreadsheet size={15} /> Export Excel
          </button>
          <button
            onClick={() => exportToExcel(entries, `SpaceGoods_All.xlsx`)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
          >
            <FileDown size={15} /> Export All
          </button>
        </div>
      </div>

      {/* P&L Summary */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          P&L Summary — {format(new Date(month + '-01'), 'MMMM yyyy')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Opening Balance', value: openingBalance, color: 'text-gray-700' },
            { label: 'Total Incoming', value: totalIncoming, color: 'text-emerald-600' },
            { label: 'Total Outgoing', value: totalOutgoing, color: 'text-red-500' },
            { label: 'Total COGS', value: totalCOGS, color: 'text-orange-500' },
            { label: 'Total Sales', value: totalSales, color: 'text-indigo-600' },
            { label: 'Gross Profit', value: grossProfit, color: grossProfit >= 0 ? 'text-emerald-600' : 'text-red-500' },
            { label: 'Net Cash Flow', value: netCashFlow, color: netCashFlow >= 0 ? 'text-emerald-600' : 'text-red-500' },
            { label: 'Closing Balance', value: closingBalance, color: 'text-blue-600' },
          ].map(row => (
            <div key={row.label} className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">{row.label}</p>
              <p className={`text-lg font-bold ${row.color}`}>{formatCompact(row.value)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Channel Breakdown */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Channel Sales Breakdown</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                  <th className="pb-2 text-left">Channel</th>
                  <th className="pb-2 text-right">Sales</th>
                  <th className="pb-2 text-right">% Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => {
                  const val = channelTotals[ch]
                  const pct = totalSales > 0 ? (val / totalSales) * 100 : 0
                  return (
                    <tr key={ch}>
                      <td className="py-2.5 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CHANNEL_COLORS[ch] }} />
                        {CHANNEL_LABELS[ch]}
                      </td>
                      <td className="py-2.5 text-right font-medium">{formatCurrency(val)}</td>
                      <td className="py-2.5 text-right text-gray-500">{pct.toFixed(1)}%</td>
                    </tr>
                  )
                })}
                <tr className="font-bold border-t border-gray-200">
                  <td className="py-2.5">Total</td>
                  <td className="py-2.5 text-right">{formatCurrency(totalSales)}</td>
                  <td className="py-2.5 text-right">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => ({
                name: CHANNEL_LABELS[ch],
                Sales: channelTotals[ch],
                color: CHANNEL_COLORS[ch],
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={v => formatCompact(v)} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [formatCurrency(v)]} />
                <Bar dataKey="Sales" radius={[4, 4, 0, 0]}>
                  {(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => (
                    <Cell key={ch} fill={CHANNEL_COLORS[ch]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Cumulative cash flow */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Cumulative Net Cash Flow</h2>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={cumulativeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={v => formatCompact(v)} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => [formatCurrency(v), name]} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="NetFlow" stroke="#6366f1" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Cumulative" stroke="#10b981" strokeWidth={2.5} dot={false} strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Detailed Entries ({monthEntries.length} days)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wide font-semibold">
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Opening</th>
                <th className="px-4 py-3 text-right">Incoming</th>
                <th className="px-4 py-3 text-right">Outgoing</th>
                <th className="px-4 py-3 text-right">COGS</th>
                {(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => (
                  <th key={ch} className="px-4 py-3 text-right whitespace-nowrap">{CHANNEL_LABELS[ch]}</th>
                ))}
                <th className="px-4 py-3 text-right">Closing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {monthEntries.map(e => {
                const closing = e.openingBalance + e.incomingAmount - e.outgoingExpenses - e.cogs
                return (
                  <tr key={e.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-800">{e.date}</td>
                    <td className="px-4 py-2.5 text-right text-gray-500">{formatCompact(e.openingBalance)}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-600">{formatCompact(e.incomingAmount)}</td>
                    <td className="px-4 py-2.5 text-right text-red-500">{formatCompact(e.outgoingExpenses)}</td>
                    <td className="px-4 py-2.5 text-right text-orange-500">{formatCompact(e.cogs)}</td>
                    {(Object.keys(CHANNEL_LABELS) as SalesChannel[]).map(ch => (
                      <td key={ch} className="px-4 py-2.5 text-right text-gray-600">{formatCompact(e.channelSales[ch])}</td>
                    ))}
                    <td className={`px-4 py-2.5 text-right font-semibold ${closing >= e.openingBalance ? 'text-emerald-600' : 'text-red-500'}`}>
                      {formatCompact(closing)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {monthEntries.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">No data for this month.</div>
          )}
        </div>
      </div>
    </div>
  )
}
