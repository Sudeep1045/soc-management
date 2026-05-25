import React, { useState, useEffect } from 'react'
import { usersApi } from '../api/tickets'
import { categoryLabel, severityLabel } from '../utils/helpers'

const severities = ['critical', 'high', 'medium', 'low', 'info']
const categories = ['malware','phishing','unauthorized_access','ddos','data_breach','insider_threat','vulnerability','other']

export default function TicketForm({ initial, onSubmit, onCancel, loading }) {
  const [users, setUsers] = useState([])
  const [form, setForm]   = useState({
    title:           initial?.title ?? '',
    description:     initial?.description ?? '',
    severity:        initial?.severity ?? 'medium',
    category:        initial?.category ?? 'other',
    assignee_id:     initial?.assignee_id ?? undefined,
    source_ip:       initial?.source_ip ?? '',
    affected_assets: initial?.affected_assets ?? '',
    ioc:             initial?.ioc ?? '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    usersApi.list().then(r => setUsers(r.data)).catch(() => {})
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required'); return }
    if (!form.description.trim()) { setError('Description is required'); return }
    setError('')
    await onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="px-3 py-2 bg-soc-red/10 border border-soc-red/30 rounded text-soc-red text-sm font-mono">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-mono text-soc-subtle mb-1.5">TITLE *</label>
        <input
          className="input-field"
          placeholder="Brief incident description…"
          value={form.title}
          onChange={e => set('title', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-xs font-mono text-soc-subtle mb-1.5">DESCRIPTION *</label>
        <textarea
          className="input-field resize-none"
          rows={4}
          placeholder="Detailed incident information, steps to reproduce, impact…"
          value={form.description}
          onChange={e => set('description', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-mono text-soc-subtle mb-1.5">SEVERITY *</label>
          <select
            className="input-field"
            value={form.severity}
            onChange={e => set('severity', e.target.value)}
          >
            {severities.map(s => (
              <option key={s} value={s}>{severityLabel[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono text-soc-subtle mb-1.5">CATEGORY *</label>
          <select
            className="input-field"
            value={form.category}
            onChange={e => set('category', e.target.value)}
          >
            {categories.map(c => (
              <option key={c} value={c}>{categoryLabel[c]}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono text-soc-subtle mb-1.5">ASSIGNEE</label>
        <select
          className="input-field"
          value={form.assignee_id ?? ''}
          onChange={e => set('assignee_id', e.target.value ? Number(e.target.value) : undefined)}
        >
          <option value="">Unassigned</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.full_name} ({u.role.replace('_', ' ')})</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-xs font-mono text-soc-subtle mb-1.5">SOURCE IP</label>
          <input
            className="input-field font-mono"
            placeholder="192.168.1.100"
            value={form.source_ip}
            onChange={e => set('source_ip', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-soc-subtle mb-1.5">AFFECTED ASSETS</label>
          <input
            className="input-field"
            placeholder="server-01, db-prod, workstation-42…"
            value={form.affected_assets}
            onChange={e => set('affected_assets', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-soc-subtle mb-1.5">IOC / INDICATORS</label>
          <input
            className="input-field font-mono"
            placeholder="Hash, domain, IP, CVE…"
            value={form.ioc}
            onChange={e => set('ioc', e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving…' : initial ? 'Update Ticket' : 'Create Ticket'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
