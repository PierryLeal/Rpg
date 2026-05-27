'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/auth'

function AuthHydrator() {
  const { token, fetchMe, logout } = useAuthStore()

  useEffect(() => {
    if (!token) return
    // Silently validate the stored token on every app load.
    // fetchMe calls /auth/me; if it returns 401 the interceptor will
    // automatically try /auth/refresh before redirecting to login.
    fetchMe().catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60 * 1000, retry: 1 },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydrator />
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1A1208',
            color: '#F4E4C1',
            border: '1px solid rgba(201, 168, 76, 0.4)',
            fontFamily: 'Merriweather, serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#C9A84C', secondary: '#1A1208' },
          },
          error: {
            iconTheme: { primary: '#8B1A1A', secondary: '#F4E4C1' },
          },
        }}
      />
    </QueryClientProvider>
  )
}
