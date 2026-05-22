import { DailyEntry, DashboardStats, ChannelSales, SalesChannel } from '../types'

export function computeStats(entries: DailyEntry[]): DashboardStats {
  if (entries.length === 0) {
    return {
      currentBalance: 0,
      totalIncoming: 0,
      totalOutgoing: 0,
      totalCOGS: 0,
      totalSales: 0,
      netCashFlow: 0,
      grossProfit: 0,
    }
  }

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const last = sorted[sorted.length - 1]

  const totalIncoming = entries.reduce((s, e) => s + e.incomingAmount, 0)
  const totalOutgoing = entries.reduce((s, e) => s + e.outgoingExpenses, 0)
  const totalCOGS = entries.reduce((s, e) => s + e.cogs, 0)
  const totalSales = entries.reduce(
    (s, e) => s + Object.values(e.channelSales).reduce((a, b) => a + b, 0),
    0
  )

  const currentBalance = last.openingBalance + last.incomingAmount - last.outgoingExpenses - last.cogs

  return {
    currentBalance,
    totalIncoming,
    totalOutgoing,
    totalCOGS,
    totalSales,
    netCashFlow: totalIncoming - totalOutgoing - totalCOGS,
    grossProfit: totalSales - totalCOGS,
  }
}

export function aggregateChannelSales(entries: DailyEntry[]): ChannelSales {
  const base: ChannelSales = {
    DF_AMZ_PO: 0,
    FK_PO: 0,
    Katana_Site: 0,
    Offline: 0,
    Badpeople_Site: 0,
  }
  return entries.reduce((acc, e) => {
    (Object.keys(e.channelSales) as SalesChannel[]).forEach(ch => {
      acc[ch] += e.channelSales[ch]
    })
    return acc
  }, base)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatCompact(value: number): string {
  if (Math.abs(value) >= 1_00_000) {
    return `₹${(value / 1_00_000).toFixed(1)}L`
  }
  if (Math.abs(value) >= 1000) {
    return `₹${(value / 1000).toFixed(1)}K`
  }
  return formatCurrency(value)
}
