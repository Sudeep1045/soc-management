import React from 'react'
import { Settings, User, Bell, Shield, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getRoleColor } from '../utils/helpers'
import Layout from '../components/Layout'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <Layout>
      <div className="mb-5">
        <h1 className="font-display font-bold text-2xl text-soc-text tracking-wide">Settings</h1>
        <p className="text-xs text-soc-subtle font-mono mt-0.5">Account & system configuration</p>
      </div>

      <div className="max-w-xl space-y-4">
        {/* Profile */}
        <div className="panel p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-soc-border">
            <User className="w-4 h-4 text-soc-accent" />
            <h2 className="font-display font-semibold text-soc-text">Profile</h2>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-xl bg-soc-accent/10 border border-soc-accent/30 flex items-center justify-center">
              <span className="font-mono font-bold text-soc-accent text-lg">{user?.avatar_initials}</span>
            </div>
            <div>
              <p className="font-semibold text-soc-text">{user?.full_name}</p>
              <p className={`text-sm font-mono capitalize ${getRoleColor(user?.role ?? '')}`}>
                {user?.role?.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1">USERNAME</label>
              <input className="input-field" value={user?.username ?? ''} disabled />
            </div>
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1">EMAIL</label>
              <input className="input-field" value={user?.email ?? ''} disabled />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="panel p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-soc-border">
            <Bell className="w-4 h-4 text-soc-accent" />
            <h2 className="font-display font-semibold text-soc-text">Notifications</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Email on ticket assignment', key: 'assign' },
              { label: 'Email on critical severity tickets', key: 'critical' },
              { label: 'Email on status changes', key: 'status' },
              { label: 'Daily digest report', key: 'digest' },
            ].map(item => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-soc-text group-hover:text-soc-accent transition-colors">{item.label}</span>
                <input type="checkbox" defaultChecked className="accent-soc-accent w-4 h-4" />
              </label>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="panel p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-soc-border">
            <Shield className="w-4 h-4 text-soc-accent" />
            <h2 className="font-display font-semibold text-soc-text">Security</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1">NEW PASSWORD</label>
              <input className="input-field" type="password" placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1">CONFIRM PASSWORD</label>
              <input className="input-field" type="password" placeholder="••••••••" />
            </div>
            <button className="btn-primary">Update Password</button>
          </div>
        </div>

        {/* Session */}
        <div className="panel p-5 border-soc-red/20">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-soc-border">
            <LogOut className="w-4 h-4 text-soc-red" />
            <h2 className="font-display font-semibold text-soc-red">Session</h2>
          </div>
          <button onClick={handleLogout} className="btn-danger flex items-center gap-2">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </Layout>
  )
}
