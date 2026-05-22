import React from 'react'
import { LayoutDashboard, PlusCircle, FileText, Rocket } from 'lucide-react'

export type Page = 'dashboard' | 'entry' | 'reports'

interface Props {
  current: Page
  onChange: (p: Page) => void
}

const NAV = [
  { id: 'dashboard' as Page, label: 'Dashboard',    icon: LayoutDashboard },
  { id: 'entry'     as Page, label: 'Daily Entry',  icon: PlusCircle },
  { id: 'reports'   as Page, label: 'Reports',      icon: FileText },
]

export function Sidebar({ current, onChange }: Props) {
  return (
    <aside className="w-56 shrink-0 bg-gray-900 text-white flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Rocket size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none">Space Goods</p>
            <p className="text-xs text-gray-400 mt-0.5">Ops Dashboard</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(item => {
          const Icon = item.icon
          const active = current === item.id
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={17} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-800 text-xs text-gray-500">
        Data stored locally in browser
      </div>
    </aside>
  )
}
