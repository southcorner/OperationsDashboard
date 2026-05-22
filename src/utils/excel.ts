import * as XLSX from 'xlsx'
import { DailyEntry, CHANNEL_LABELS, SalesChannel } from '../types'
import { format } from 'date-fns'

export function parseExcelFile(file: File): Promise<Partial<DailyEntry>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: 'array' })
        const sheet = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: 0 })

        const entries: Partial<DailyEntry>[] = rows.map((row) => ({
          date: String(row['Date'] ?? ''),
          openingBalance: Number(row['Opening Balance'] ?? 0),
          incomingAmount: Number(row['Incoming Amount'] ?? 0),
          outgoingExpenses: Number(row['Outgoing Expenses'] ?? 0),
          cogs: Number(row['COGS'] ?? 0),
          channelSales: {
            DF_AMZ_PO: Number(row['DF AMZ PO'] ?? 0),
            FK_PO: Number(row['FK PO'] ?? 0),
            Katana_Site: Number(row['Katana Site'] ?? 0),
            Offline: Number(row['Offline'] ?? 0),
            Badpeople_Site: Number(row['Badpeople Site'] ?? 0),
          },
          notes: String(row['Notes'] ?? ''),
        }))

        resolve(entries)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function exportToExcel(entries: DailyEntry[], filename?: string): void {
  const rows = entries
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({
      Date: e.date,
      'Opening Balance': e.openingBalance,
      'Incoming Amount': e.incomingAmount,
      'Outgoing Expenses': e.outgoingExpenses,
      COGS: e.cogs,
      'DF AMZ PO': e.channelSales.DF_AMZ_PO,
      'FK PO': e.channelSales.FK_PO,
      'Katana Site': e.channelSales.Katana_Site,
      Offline: e.channelSales.Offline,
      'Badpeople Site': e.channelSales.Badpeople_Site,
      Notes: e.notes ?? '',
    }))

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Operations')

  // Style column widths
  ws['!cols'] = [
    { wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 14 },
    { wch: 14 }, { wch: 10 }, { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 30 },
  ]

  const name = filename ?? `SpaceGoods_${format(new Date(), 'yyyy-MM-dd')}.xlsx`
  XLSX.writeFile(wb, name)
}

export function getExcelTemplate(): void {
  const headers = [
    'Date', 'Opening Balance', 'Incoming Amount', 'Outgoing Expenses', 'COGS',
    'DF AMZ PO', 'FK PO', 'Katana Site', 'Offline', 'Badpeople Site', 'Notes',
  ]
  const example = [
    format(new Date(), 'yyyy-MM-dd'), 250000, 55000, 18000, 22000,
    15000, 12000, 8000, 5000, 15000, 'Sample entry',
  ]

  const ws = XLSX.utils.aoa_to_sheet([headers, example])
  ws['!cols'] = headers.map(() => ({ wch: 18 }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Template')
  XLSX.writeFile(wb, 'SpaceGoods_Template.xlsx')
}
