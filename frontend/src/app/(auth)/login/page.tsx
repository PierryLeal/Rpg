'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/auth'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false)
  const router = useRouter()
  const { login } = useAuthStore()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password)
      toast.success('Bem-vindo de volta, aventureiro!')
      router.push('/dashboard')
    } catch {
      toast.error('Email ou senha incorretos')
    }
  }

  return (
    <div className="min-h-screen bg-dnd-dark-bg flex items-center justify-center px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-radial from-dnd-deep-blue/10 via-transparent to-transparent pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="font-cinzel-decorative font-bold text-3xl text-dnd-gold mb-2"
                style={{ textShadow: '0 0 20px rgba(201, 168, 76, 0.4)' }}>
              Taverna Digital
            </h1>
          </Link>
          <p className="font-merriweather text-dnd-parchment/60 text-sm">
            Entre na taverna e retome sua jornada
          </p>
        </div>

        {/* Form Panel */}
        <div className="dnd-panel p-8">
          <div className="dnd-divider mb-6">
            <span className="font-cinzel text-dnd-gold/60 text-sm tracking-widest uppercase">Entrar</span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block font-cinzel text-xs text-dnd-gold/70 tracking-widest uppercase mb-2">
                Email
              </label>
              <input
                {...register('email')}
                type="email"
                placeholder="seu@email.com"
                className="input-dnd"
                autoComplete="email"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400 font-merriweather">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block font-cinzel text-xs text-dnd-gold/70 tracking-widest uppercase mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-dnd pr-12"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dnd-stone-light/60 hover:text-dnd-gold transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400 font-merriweather">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-dnd-primary w-full flex items-center justify-center gap-2 mt-6"
            >
              <LogIn className="w-4 h-4" />
              {isSubmitting ? 'Entrando...' : 'Entrar na Taverna'}
            </button>
          </form>

          {/* Divider */}
          <div className="dnd-divider my-6">
            <span className="text-dnd-stone-light/40 text-xs">ou continue com</span>
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-dnd-secondary flex items-center justify-center gap-2 py-2.5 text-sm">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button className="btn-dnd-secondary flex items-center justify-center gap-2 py-2.5 text-sm">
              <svg className="w-4 h-4 text-[#5865F2]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.082.114 18.104.135 18.12a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
              </svg>
              Discord
            </button>
          </div>

          <p className="text-center mt-6 font-merriweather text-sm text-dnd-parchment/50">
            Não tem conta?{' '}
            <Link href="/register" className="text-dnd-gold hover:text-dnd-gold-light transition-colors">
              Criar conta gratuita
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
