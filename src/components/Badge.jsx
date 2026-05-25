import React from 'react'
import { severityBadgeClass, severityLabel, statusBadgeClass, statusLabel } from '../utils/helpers'

export function SeverityBadge({ value }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-semibold border ${severityBadgeClass[value]}`}>
      {severityLabel[value]}
    </span>
  )
}

export function StatusBadge({ value }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono border ${statusBadgeClass[value]}`}>
      {statusLabel[value]}
    </span>
  )
}

export function Badge({ value, className = '' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono border border-soc-border text-soc-subtle ${className}`}>
      {value}
    </span>
  )
}
