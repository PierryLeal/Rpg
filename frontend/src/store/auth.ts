import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'

interface User {
  id: string
  username: string
  email: string
  role: 'PLAYER' | 'DM' | 'ADMIN'
  avatar?: string
}

interface AuthStore {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string, role: 'PLAYER' | 'DM') => Promise<void>
  logout: () => Promise<void>
  fetchMe: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        set({ user: data.user, token: data.token })
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
      },

      register: async (username, email, password, role) => {
        const { data } = await api.post('/auth/register', { username, email, password, role })
        set({ user: data.user, token: data.token })
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
      },

      logout: async () => {
        try { await api.post('/auth/logout') } catch {}
        set({ user: null, token: null })
        delete api.defaults.headers.common['Authorization']
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me')
          set({ user: data })
        } catch {
          set({ user: null, token: null })
        }
      },
    }),
    {
      name: 'rpg-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
        }
      },
    }
  )
)
