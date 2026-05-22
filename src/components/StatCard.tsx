import React from 'react'
import { LucideIcon } from 'lucide-react'
import { formatCompact } from '../utils/calculations'

interface Props {
  label: string
  value: number
  icon: LucideIcon
  color: 'green' | 'red' | 'blue' | 'purple' | 'orange' | 'indigo'
  trend?: number
  subtitle?: string
}

const COLOR_MAP = {
  green:  { bg: 'bg-emerald-50',  icon: 'bg-emerald-100 text-emerald-600',  text: 'text-emerald-700' },
  red:    { bg: 'bg-red-50',      icon: 'bg-red-100 text-red-600',          text: 'text-red-700' },
  blue:   { bg: 'bg-blue-50',     icon: 'bg-blue-100 text-blue-600',        text: 'text-blue-700' },
  purple: { bg: 'bg-purple-50',   icon: 'bg-purple-100 text-purple-600',    text: 'text-purple-700' },
  orange: { bg: 'bg-orange-50',   icon: 'bg-orange-100 text-orange-600',    text: 'text-orange-700' },
  indigo: { bg: 'bg-indigo-50',   icon: 'bg-indigo-100 text-indigo-600',    text: 'text-indigo-700' },
}

export function StatCard({ label, value, icon: Icon, color, trend, subtitle }: Props) {
  const c = COLOR_MAP[color]
  return (
    <div className={`rounded-xl p-5 ${c.bg} border border-white/60 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${c.text}`}>{formatCompact(value)}</p>
          {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2.5 ${c.icon}`}>
          <Icon size={20} />
        </div>
      </div>
      {trend !== undefined && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <span className={trend >= 0 ? 'text-emerald-600 font-medium' : 'text-red-500 font-medium'}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
          </span>
          <span className="text-gray-400">vs last period</span>
        </div>
      )}
    </div>
  )
}
