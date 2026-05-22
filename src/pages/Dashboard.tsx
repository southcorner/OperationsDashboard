import React, { useMemo, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { format, parseISO, subDays } from 'date-fns'
import {
  Wallet, TrendingUp, TrendingDown, ShoppingCart,
  DollarSign, BarChart2,
} from 'lucide-react'
import { DailyEntry, CHANNEL_LABELS, CHANNEL_COLORS, SalesChannel } from '../types'
import { computeStats, aggregateChannelSales, formatCurrency, formatCompact } from '../utils/calculations'
import { StatCard } from '../components/StatCard'

interface Props {
  entries: DailyEntry[]
}

const RANGES = [7, 14, 30] as const
type Range = typeof RANGES[number]

export function Dashboard({ entries }: Props) {
  const [range, setRange] = useState<Range>(30)

  const filtered = useMemo(() => {
    const cutoff = format(subDays(new Date(), range - 1), 'yyyy-MM-dd')
    return entries
      .filter(e => e.date >= cutoff)
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [entries, range])

  const stats = useMemo(() => computeStats(filtered), [filtered])
  const channelTotals = useMemo(() => aggregateChannelSales(filtered), [filtered])

  const chartData = useMemo(() =>
    filtered.map(e => ({
      date: format(parseISO(e.date), 'dd MMM'),
      Incoming: e.incomingAmount,
      Outgoing: e.outgoingExpenses,
      COGS: e.cogs,
      Balance: e.openingBalance + e.incomingAmount - e.outgoingExpenses - e.cogs,
    })),
    [filtered]
  )

  const channelPieData = useMemo(() =>
    (Object.keys(channelTotals) as SalesChannel[]).map(ch => ({
      name: CHANNEL_LABELS[ch],
      value: channelTotals[ch],
      color: CHANNEL_COLORS[ch],
    })).filter(d => d.value > 0),
    [channelTotals]
  )

  const channelBarData = useMemo(() => {
    const byDate = filtered.map(e => {
      const row: Record<string, string | number> = {
        date: format(parseISO(e.date), 'dd MMM'),
      }
      ;(Object.keys(e.channelSales) as SalesChannel[]).forEach(ch => {
        row[CHANNEL_LABELS[ch]] = e.channelSales[ch]
      })
      return row
    })
    return byDate
  }, [filtered])

  const tooltipStyle = {
    backgroundColor: '#1e293b',
    border: 'none',
    borderRadius: '8px',
    color: '#f1f5f9',
    fontSize: 12,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cash Flow Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Space Goods Operations Dashboard</p>
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                range === r
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Current Balance"
          value={stats.currentBalance}
          icon={Wallet}
          color="blue"
          subtitle="Latest day closing"
        />
        <StatCard
          label="Total Incoming"
          value={stats.totalIncoming}
          icon={TrendingUp}
          color="green"
          subtitle={`${range}-day period`}
        />
        <StatCard
          label="Total Outgoing"
          value={stats.totalOutgoing}
          icon={TrendingDown}
          color="red"
          subtitle="Expenses"
        />
        <StatCard
          label="Total COGS"
          value={stats.totalCOGS}
          icon={ShoppingCart}
          color="orange"
          subtitle="Cost of goods"
        />
        <StatCard
          label="Total Sales"
          value={stats.totalSales}
          icon={DollarSign}
          color="indigo"
          subtitle="All channels"
        />
        <StatCard
          label="Gross Profit"
          value={stats.grossProfit}
          icon={BarChart2}
          color={stats.grossProfit >= 0 ? 'green' : 'red'}
          subtitle="Sales − COGS"
        />
      </div>

      {/* Cash Flow Area Chart */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Daily Cash Flow</h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gIncoming" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gOutgoing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis
              tickFormatter={v => formatCompact(v)}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number, name: string) => [formatCurrency(v), name]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="Incoming" stroke="#10b981" fill="url(#gIncoming)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="Outgoing" stroke="#ef4444" fill="url(#gOutgoing)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="Balance" stroke="#3b82f6" fill="url(#gBalance)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row: Channel breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Sales by Channel</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={channelPieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {channelPieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number) => [formatCurrency(v)]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {channelPieData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-800">{formatCompact(d.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stacked channel bar chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Daily Channel Sales</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={channelBarData} barSize={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={v => formatCompact(v)} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number, name: string) => [formatCurrency(v), name]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {(Object.keys(CHANNEL_COLORS) as SalesChannel[]).map(ch => (
                <Bar key={ch} dataKey={CHANNEL_LABELS[ch]} stackId="a" fill={CHANNEL_COLORS[ch]} radius={[2, 2, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* COGS vs Incoming bar chart */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Incoming vs Outgoing vs COGS</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barGap={2} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={v => formatCompact(v)} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number, name: string) => [formatCurrency(v), name]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Incoming" fill="#10b981" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Outgoing" fill="#ef4444" radius={[3, 3, 0, 0]} />
            <Bar dataKey="COGS" fill="#f59e0b" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
