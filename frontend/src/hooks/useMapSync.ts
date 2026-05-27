'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { MapCell } from '@/components/map/IsometricMap'

// ── DM hook: publish map updates to all players ───────────────────────────────

export function useMapPublish(sessionId: string | null) {
  const [publishing, setPublishing] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const publish = useCallback((cells: MapCell[][]) => {
    if (!sessionId) return
    if (timerRef.current) clearTimeout(timerRef.current)
    // Debounce 600ms so rapid brush strokes don't flood the server
    timerRef.current = setTimeout(async () => {
      setPublishing(true)
      try {
        await fetch(`/api/sessions/${sessionId}/map`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cells }),
        })
      } catch (e) {
        console.warn('Map publish failed', e)
      } finally {
        setPublishing(false)
      }
    }, 600)
  }, [sessionId])

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  return { publish, publishing }
}

// ── Player hook: receive live map updates from DM ────────────────────────────

export function useMapSubscribe(sessionId: string | null) {
  const [cells, setCells]       = useState<MapCell[][] | null>(null)
  const [connected, setConnected] = useState(false)
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (!sessionId) return

    const es = new EventSource(`/api/sessions/${sessionId}/map/stream`)
    esRef.current = es

    es.onopen    = () => setConnected(true)
    es.onerror   = () => setConnected(false)
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as MapCell[][]
        setCells(data)
        setConnected(true)
      } catch {}
    }

    return () => {
      es.close()
      esRef.current = null
      setConnected(false)
    }
  }, [sessionId])

  return { cells, connected }
}
