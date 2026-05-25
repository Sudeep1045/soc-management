import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, RefreshCw, ArrowRight } from 'lucide-react'
import { ticketsApi } from '../api/tickets'
import { timeAgo } from '../utils/helpers'
import Layout from '../components/Layout'

export default function ActivityFeed() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    ticketsApi.list({ size: 50 })
      .then(async r => {
        const allAudit = []
        for (const t of r.data.items.slice(0, 20)) {
          const detail = await ticketsApi.get(t.id)
          allAudit.push(...detail.data.audit_log)
        }
        allAudit.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setEntries(allAudit.slice(0, 100))
      })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  return (
    <Layout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-soc-text tracking-wide">Activity Feed</h1>
          <p className="text-xs text-soc-subtle font-mono mt-0.5">Real-time audit trail</p>
        </div>
        <button onClick={load} className="btn-secondary flex items-center gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="panel p-4">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-soc-subtle font-mono text-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-soc-accent" /> Loading activity…
          </div>
        )}
        {!loading && entries.length === 0 && (
          <p className="text-center py-12 text-soc-subtle font-mono text-sm">No activity yet.</p>
        )}
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-soc-border" />
          <div className="space-y-1 pl-10">
            {entries.map((e, i) => (
              <div key={e.id} className="relative animate-fade-in" style={{ animationDelay: `${i * 20}ms` }}>
                <div className="absolute -left-[26px] top-3 w-2 h-2 rounded-full bg-soc-accent border-2 border-soc-bg" />
                <div className="py-3 border-b border-soc-border/40 last:border-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm text-soc-text font-medium">{e.action}</p>
                      {e.field && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs font-mono text-soc-subtle">{e.field}:</span>
                          <span className="text-xs font-mono text-soc-subtle line-through">{e.old_value}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-soc-subtle" />
                          <span className="text-xs font-mono text-soc-accent">{e.new_value}</span>
                        </div>
                      )}
                      <p className="text-xs text-soc-subtle font-mono mt-1">
                        <span className="text-soc-accent">{e.user_name}</span>
                        {' · '}
                        <button
                          onClick={() => navigate(`/tickets/${e.ticket_id}`)}
                          className="hover:text-soc-accent transition-colors hover:underline"
                        >
                          Ticket #{e.ticket_id}
                        </button>
                      </p>
                    </div>
                    <span className="text-xs font-mono text-soc-subtle shrink-0 mt-0.5">
                      {timeAgo(e.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
