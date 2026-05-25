import { useState, useEffect, useCallback } from 'react'
import { ticketsApi } from '../api/tickets'

export function useTickets(opts = {}) {
  const { page = 1, size = 15, search, status, severity, assignee_id, autoFetch = true } = opts

  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const r = await ticketsApi.list({ page, size, search, status, severity, assignee_id })
      setData(r.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }, [page, size, search, status, severity, assignee_id])

  useEffect(() => {
    if (autoFetch) fetch()
  }, [fetch, autoFetch])

  return { data, loading, error, refetch: fetch }
}

export function useTicket(id) {
  const [ticket, setTicket]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const fetch = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const r = await ticketsApi.get(id)
      setTicket(r.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load ticket')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetch() }, [fetch])

  return { ticket, loading, error, refetch: fetch }
}
