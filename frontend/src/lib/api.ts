import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

function processQueue(token: string) {
  refreshQueue.forEach(cb => cb(token))
  refreshQueue = []
}

api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    // Don't refresh on the refresh/login/register endpoints themselves
    if (original.url?.includes('/auth/refresh') || original.url?.includes('/auth/login') || original.url?.includes('/auth/register')) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      // Queue this request until the ongoing refresh completes
      return new Promise(resolve => {
        refreshQueue.push(token => {
          original.headers['Authorization'] = `Bearer ${token}`
          resolve(api(original))
        })
      })
    }

    original._retry = true
    isRefreshing = true

    try {
      const { data } = await api.post('/auth/refresh')
      const newToken: string = data.token

      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
      original.headers['Authorization'] = `Bearer ${newToken}`

      // Update the persisted store without importing the store here (avoids circular deps)
      // The store listens via onRehydrateStorage; we just patch localStorage directly
      try {
        const stored = localStorage.getItem('rpg-auth')
        if (stored) {
          const parsed = JSON.parse(stored)
          parsed.state.token = newToken
          if (data.user) parsed.state.user = data.user
          localStorage.setItem('rpg-auth', JSON.stringify(parsed))
        }
      } catch {}

      processQueue(newToken)
      return api(original)
    } catch {
      processQueue('')
      // Clear stale auth and redirect
      localStorage.removeItem('rpg-auth')
      delete api.defaults.headers.common['Authorization']
      if (typeof window !== 'undefined') window.location.href = '/login'
      return Promise.reject(error)
    } finally {
      isRefreshing = false
    }
  }
)
