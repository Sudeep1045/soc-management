import React from 'react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import clsx from 'clsx'

const styles = {
  success: { icon: <CheckCircle2 className="w-4 h-4" />, cls: 'border-green-500/40 bg-green-500/10 text-green-400' },
  error:   { icon: <XCircle      className="w-4 h-4" />, cls: 'border-red-500/40   bg-red-500/10   text-red-400'   },
  warning: { icon: <AlertTriangle className="w-4 h-4"/>, cls: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400' },
  info:    { icon: <Info         className="w-4 h-4" />, cls: 'border-soc-accent/40 bg-soc-accent/10 text-soc-accent' },
}

export default function Toaster({ toasts, dismiss }) {
  if (!toasts.length) return null
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => {
        const s = styles[t.type]
        return (
          <div
            key={t.id}
            className={clsx(
              'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg',
              'font-mono text-sm animate-slide-in pointer-events-auto min-w-[260px] max-w-sm',
              s.cls
            )}
          >
            {s.icon}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100 transition-opacity">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
