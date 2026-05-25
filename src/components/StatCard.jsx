import React from 'react'
import clsx from 'clsx'

const colorMap = {
  accent: { border: 'border-soc-accent/30', glow: 'bg-soc-accent/10', text: 'text-soc-accent', icon: 'text-soc-accent' },
  red:    { border: 'border-red-500/30',    glow: 'bg-red-500/10',    text: 'text-red-400',    icon: 'text-red-400'    },
  orange: { border: 'border-orange-500/30', glow: 'bg-orange-500/10', text: 'text-orange-400', icon: 'text-orange-400' },
  yellow: { border: 'border-yellow-500/30', glow: 'bg-yellow-500/10', text: 'text-yellow-400', icon: 'text-yellow-400' },
  green:  { border: 'border-green-500/30',  glow: 'bg-green-500/10',  text: 'text-green-400',  icon: 'text-green-400'  },
  purple: { border: 'border-purple-500/30', glow: 'bg-purple-500/10', text: 'text-purple-400', icon: 'text-purple-400' },
}

export default function StatCard({ label, value, icon, color = 'accent', sub }) {
  const c = colorMap[color]
  return (
    <div className={clsx('panel p-4 flex items-start gap-3', c.border)}>
      <div className={clsx('p-2 rounded', c.glow, c.icon)}>{icon}</div>
      <div>
        <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">{label}</p>
        <p className={clsx('text-2xl font-display font-bold mt-0.5', c.text)}>{value}</p>
        {sub && <p className="text-xs text-soc-subtle mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
