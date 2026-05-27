'use client'

import { useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/auth'

export function useSocket(sessionId: string | null) {
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const { token } = useAuthStore()

  useEffect(() => {
    if (!sessionId || !token) return

    const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3005', {
      auth: { token },
      transports: ['websocket', 'polling'],
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-session', sessionId)
    })

    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', (err) => console.error('Socket error:', err))

    return () => {
      socket.emit('leave-session', sessionId)
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
    }
  }, [sessionId, token])

  return { socket: socketRef.current, connected }
}
