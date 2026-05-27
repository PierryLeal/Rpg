// In-memory session map store + SSE broadcaster.
// Works in a single-process Node environment (next dev / next start).

import type { MapCell } from '@/components/map/IsometricMap'

type Controller = ReadableStreamDefaultController<Uint8Array>

const maps        = new Map<string, MapCell[][]>()
const subscribers = new Map<string, Set<Controller>>()

export function getSessionMap(sessionId: string): MapCell[][] | null {
  return maps.get(sessionId) ?? null
}

export function setSessionMap(sessionId: string, cells: MapCell[][]) {
  maps.set(sessionId, cells)
  broadcast(sessionId, cells)
}

export function subscribeToSession(sessionId: string, ctrl: Controller): () => void {
  if (!subscribers.has(sessionId)) subscribers.set(sessionId, new Set())
  subscribers.get(sessionId)!.add(ctrl)

  // Send current state immediately on connect
  const current = maps.get(sessionId)
  if (current) {
    try {
      ctrl.enqueue(encode(`data: ${JSON.stringify(current)}\n\n`))
    } catch {}
  }

  return () => subscribers.get(sessionId)?.delete(ctrl)
}

function broadcast(sessionId: string, cells: MapCell[][]) {
  const subs = subscribers.get(sessionId)
  if (!subs || subs.size === 0) return
  const msg = encode(`data: ${JSON.stringify(cells)}\n\n`)
  for (const ctrl of subs) {
    try { ctrl.enqueue(msg) } catch { subs.delete(ctrl) }
  }
}

function encode(s: string) {
  return new TextEncoder().encode(s)
}
