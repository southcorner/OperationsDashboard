export type SalesChannel = 'DF_AMZ_PO' | 'FK_PO' | 'Katana_Site' | 'Offline' | 'Badpeople_Site'

export const CHANNEL_LABELS: Record<SalesChannel, string> = {
  DF_AMZ_PO: 'DF – AMZ PO',
  FK_PO: 'FK PO',
  Katana_Site: 'Katana Site',
  Offline: 'Offline',
  Badpeople_Site: 'Badpeople Site',
}

export const CHANNEL_COLORS: Record<SalesChannel, string> = {
  DF_AMZ_PO: '#6366f1',
  FK_PO: '#f59e0b',
  Katana_Site: '#10b981',
  Offline: '#ef4444',
  Badpeople_Site: '#3b82f6',
}

export interface ChannelSales {
  DF_AMZ_PO: number
  FK_PO: number
  Katana_Site: number
  Offline: number
  Badpeople_Site: number
}

export interface DailyEntry {
  id: string
  date: string          // ISO date string YYYY-MM-DD
  openingBalance: number
  incomingAmount: number
  outgoingExpenses: number
  cogs: number
  channelSales: ChannelSales
  notes?: string
}

export interface DashboardStats {
  currentBalance: number
  totalIncoming: number
  totalOutgoing: number
  totalCOGS: number
  totalSales: number
  netCashFlow: number
  grossProfit: number
}
