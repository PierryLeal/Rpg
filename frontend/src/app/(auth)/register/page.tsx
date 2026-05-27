'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Sword, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/auth'

const registerSchema = z.object({
  username: z.string().min(3, 'Mínimo 3 caracteres').max(30, 'Máximo 30 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  confirmPassword: z.string(),
  role: z.enum(['PLAYER', 'DM']),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false)
  const router = useRouter()
  const { register: registerUser } = useAuthStore()

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'PLAYER' },
  })

  const role = watch('role')

  const onSubmit = async (data: RegisterForm) => {
    try {
      await registerUser(data.username, data.email, data.password, data.role)
      toast.success('Bem-vindo à taverna, aventureiro!')
      router.push('/dashboard')
    } catch {
      toast.error('Erro ao criar conta. Tente novamente.')
    }
  }

  return (
    <div className="min-h-screen bg-dnd-dark-bg flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 bg-gradient-radial from-dnd-dark-red/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="font-cinzel-decorative font-bold text-3xl text-dnd-gold mb-2">
              Taverna Digital
            </h1>
          </Link>
          <p className="font-merriweather text-dnd-parchment/60 text-sm">
            Forje sua lenda e junte-se aos aventureiros
          </p>
        </div>

        <div className="dnd-panel p-8">
          <div className="dnd-divider mb-6">
            <span className="font-cinzel text-dnd-gold/60 text-sm tracking-widest uppercase">Criar Conta</span>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block font-cinzel text-xs text-dnd-gold/70 tracking-widest uppercase mb-3">
              Você é...
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setValue('role', 'PLAYER')}
                className={`p-4 rounded border-2 transition-all duration-200 text-center group ${
                  role === 'PLAYER'
                    ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                    : 'border-dnd-stone/30 hover:border-dnd-gold/40'
                }`}
              >
                <Sword className={`w-6 h-6 mx-auto mb-2 ${role === 'PLAYER' ? 'text-dnd-gold' : 'text-dnd-stone-light'}`} />
                <p className={`font-cinzel text-sm ${role === 'PLAYER' ? 'text-dnd-gold' : 'text-dnd-parchment/70'}`}>
                  Jogador
                </p>
                <p className="font-merriweather text-xs text-dnd-parchment/40 mt-1">Aventureiro</p>
              </button>
              <button
                type="button"
                onClick={() => setValue('role', 'DM')}
                className={`p-4 rounded border-2 transition-all duration-200 text-center group ${
                  role === 'DM'
                    ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                    : 'border-dnd-stone/30 hover:border-dnd-gold/40'
                }`}
              >
                <Shield className={`w-6 h-6 mx-auto mb-2 ${role === 'DM' ? 'text-dnd-gold' : 'text-dnd-stone-light'}`} />
                <p className={`font-cinzel text-sm ${role === 'DM' ? 'text-dnd-gold' : 'text-dnd-parchment/70'}`}>
                  Mestre
                </p>
                <p className="font-merriweather text-xs text-dnd-parchment/40 mt-1">Dungeon Master</p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block font-cinzel text-xs text-dnd-gold/70 tracking-widest uppercase mb-2">
                Nome de Aventureiro
              </label>
              <input
                {...register('username')}
                type="text"
                placeholder="ThrandurOakshield"
                className="input-dnd"
                autoComplete="username"
              />
              {errors.username && (
                <p className="mt-1 text-xs text-red-400 font-merriweather">{errors.username.message}</p>
              )}
            </div>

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
                  placeholder="Mínimo 8 caracteres"
                  className="input-dnd pr-12"
                  autoComplete="new-password"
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

            <div>
              <label className="block font-cinzel text-xs text-dnd-gold/70 tracking-widest uppercase mb-2">
                Confirmar Senha
              </label>
              <input
                {...register('confirmPassword')}
                type={showPass ? 'text' : 'password'}
                placeholder="Repita a senha"
                className="input-dnd"
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400 font-merriweather">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-dnd-primary w-full mt-6"
            >
              {isSubmitting ? 'Forjando lenda...' : 'Forjar Lenda'}
            </button>
          </form>

          <p className="text-center mt-6 font-merriweather text-sm text-dnd-parchment/50">
            Já tem uma conta?{' '}
            <Link href="/login" className="text-dnd-gold hover:text-dnd-gold-light transition-colors">
              Entrar na Taverna
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
