import { DailyEntry } from '../types'
import { format, subDays } from 'date-fns'

export function generateSampleData(): DailyEntry[] {
  const entries: DailyEntry[] = []
  let balance = 250000

  for (let i = 29; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd')
    const incoming = Math.round(40000 + Math.random() * 60000)
    const outgoing = Math.round(15000 + Math.random() * 25000)
    const cogs = Math.round(incoming * (0.35 + Math.random() * 0.15))
    const dfAmz = Math.round(incoming * (0.25 + Math.random() * 0.1))
    const fkPo = Math.round(incoming * (0.15 + Math.random() * 0.1))
    const katana = Math.round(incoming * (0.1 + Math.random() * 0.05))
    const offline = Math.round(incoming * (0.05 + Math.random() * 0.05))
    const badpeople = incoming - dfAmz - fkPo - katana - offline

    entries.push({
      id: `entry-${i}`,
      date,
      openingBalance: balance,
      incomingAmount: incoming,
      outgoingExpenses: outgoing,
      cogs,
      channelSales: {
        DF_AMZ_PO: dfAmz,
        FK_PO: fkPo,
        Katana_Site: katana,
        Offline: offline,
        Badpeople_Site: badpeople,
      },
      notes: '',
    })

    balance = balance + incoming - outgoing - cogs
  }

  return entries
}
