import { useCallback, useEffect, useRef, useState } from 'react'

const POLL_MS = 45_000

// Read-only: one GET to /api/state (same origin, browser sends the Basic-auth credentials).
export function useDashboardState() {
  const [state, setState] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const timer = useRef(null)

  const load = useCallback(async () => {
    try {
      if (import.meta.env.DEV) {
        // Dev-only sample data; this branch is removed from the production bundle.
        const { mockState } = await import('./mock.js')
        setState({ ...mockState, generated_at: Math.floor(Date.now() / 1000) })
        setError(null)
      } else {
        const res = await fetch('api/state', { cache: 'no-store', credentials: 'same-origin' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        setState(await res.json())
        setError(null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const tick = () => { if (!document.hidden) load() }
    timer.current = setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(timer.current); document.removeEventListener('visibilitychange', tick) }
  }, [load])

  return { state, error, loading, reload: load }
}
