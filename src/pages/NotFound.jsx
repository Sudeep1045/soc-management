import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldOff, ArrowLeft } from 'lucide-react'
import Layout from '../components/Layout'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ShieldOff className="w-16 h-16 text-soc-muted mb-4" strokeWidth={1} />
        <h1 className="font-display font-bold text-4xl text-soc-text mb-2">404</h1>
        <p className="font-mono text-soc-subtle mb-6">Page not found or access denied.</p>
        <button onClick={() => navigate('/')} className="btn-secondary flex items-center gap-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Dashboard
        </button>
      </div>
    </Layout>
  )
}
