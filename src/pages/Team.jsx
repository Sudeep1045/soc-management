import React, { useEffect, useState } from 'react'
import { Users, RefreshCw, Shield } from 'lucide-react'
import { usersApi } from '../api/tickets'
import { getRoleColor } from '../utils/helpers'
import Layout from '../components/Layout'

export default function Team() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    usersApi.list().then(r => setUsers(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const rolePriority = { admin: 0, team_lead: 1, senior_analyst: 2, analyst: 3 }
  const sorted = [...users].sort((a, b) => (rolePriority[a.role] ?? 9) - (rolePriority[b.role] ?? 9))

  return (
    <Layout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-soc-text tracking-wide">SOC Team</h1>
          <p className="text-xs text-soc-subtle font-mono mt-0.5">{users.length} analysts</p>
        </div>
        <button onClick={load} className="btn-secondary flex items-center gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <RefreshCw className="w-5 h-5 animate-spin text-soc-accent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sorted.map(u => (
            <div key={u.id} className="panel p-4 hover:border-soc-accent/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-soc-accent/10 border border-soc-accent/30 flex items-center justify-center shrink-0">
                  <span className="font-mono font-bold text-soc-accent text-sm">{u.avatar_initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-soc-text truncate">{u.full_name}</p>
                  <p className={`text-xs font-mono capitalize ${getRoleColor(u.role)}`}>
                    {u.role.replace(/_/g, ' ')}
                  </p>
                </div>
                {u.role === 'admin' && <Shield className="w-3.5 h-3.5 text-soc-red shrink-0" />}
              </div>
              <div className="space-y-1 border-t border-soc-border pt-3">
                <p className="text-xs text-soc-subtle font-mono truncate">@{u.username}</p>
                <p className="text-xs text-soc-subtle truncate">{u.email}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}
