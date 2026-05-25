import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, Terminal } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow]         = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ username, password })
      navigate('/')
    } catch {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-soc-bg grid-bg flex items-center justify-center p-4">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-soc-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm animate-slide-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-soc-accent/10 border border-soc-accent/30 mb-4 relative">
            <Shield className="w-8 h-8 text-soc-accent" strokeWidth={1.5} />
            <div className="absolute inset-0 bg-soc-accent/5 rounded-2xl blur-sm" />
          </div>
          <h1 className="font-display font-bold text-2xl text-soc-text tracking-widest uppercase">
            SOC<span className="text-soc-accent">·HQ</span>
          </h1>
          <p className="text-sm text-soc-subtle font-mono mt-1">Security Operations Center</p>
        </div>

        <div className="panel p-6 shadow-glow-accent">
          <div className="flex items-center gap-2 mb-5 pb-4 border-b border-soc-border">
            <Terminal className="w-3.5 h-3.5 text-soc-accent" />
            <span className="text-xs font-mono text-soc-subtle">AUTHENTICATE // SECURE ACCESS</span>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 bg-soc-red/10 border border-soc-red/30 rounded text-soc-red text-xs font-mono">
              ✗ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1.5 uppercase tracking-wider">Username</label>
              <input
                className="input-field font-mono"
                type="text"
                placeholder="analyst.user"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-soc-subtle mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  className="input-field font-mono pr-10"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-soc-subtle hover:text-soc-text transition-colors"
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary w-full mt-2"
              disabled={loading}
            >
              {loading ? 'Authenticating…' : 'Access System'}
            </button>
          </form>

          <p className="text-xs text-soc-subtle font-mono text-center mt-4">
            Demo: <span className="text-soc-accent">admin / admin123</span>
          </p>
        </div>
      </div>
    </div>
  )
}
