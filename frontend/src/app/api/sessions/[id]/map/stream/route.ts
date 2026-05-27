import { NextRequest } from 'next/server'
import { subscribeToSession } from '@/lib/map-store'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const sessionId = params.id
  let cleanup: (() => void) | undefined

  const stream = new ReadableStream<Uint8Array>({
    start(ctrl) {
      cleanup = subscribeToSession(sessionId, ctrl)
    },
    cancel() {
      cleanup?.()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection':    'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
