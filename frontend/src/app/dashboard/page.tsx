'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Sword, Map, Users, BookOpen, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user, logout } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) router.push('/login')
  }, [user, router])

  const { data: characters } = useQuery({
    queryKey: ['characters'],
    queryFn: async () => (await api.get('/characters')).data,
    enabled: !!user,
  })

  const { data: campaigns } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => (await api.get('/campaigns')).data,
    enabled: !!user,
  })

  const handleLogout = async () => {
    await logout()
    toast.success('Até a próxima aventura!')
    router.push('/')
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-dnd-dark-bg">
      {/* ─── Sidebar ──────────────────────────────────── */}
      <aside className="fixed left-0 top-0 h-full w-64 dnd-panel border-r border-dnd-gold/20 z-40 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-dnd-gold/20">
          <h1 className="font-cinzel-decorative font-bold text-xl text-dnd-gold">
            Taverna Digital
          </h1>
          <p className="font-merriweather text-xs text-dnd-parchment/40 mt-1">
            {user.role === 'DM' ? 'Dungeon Master' : 'Aventureiro'}
          </p>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-dnd-gold/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-dnd-gold/20 border border-dnd-gold/40 flex items-center justify-center">
              <span className="font-cinzel font-bold text-dnd-gold text-sm">
                {user.username[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-cinzel text-sm text-dnd-parchment">{user.username}</p>
              <p className="font-merriweather text-xs text-dnd-stone-light/60">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <NavItem href="/dashboard" icon={<Sword className="w-4 h-4" />} label="Início" active />
          <NavItem href="/character/create" icon={<Plus className="w-4 h-4" />} label="Novo Personagem" />
          <NavItem href="/campaigns" icon={<BookOpen className="w-4 h-4" />} label="Campanhas" />
          <NavItem href="/maps" icon={<Map className="w-4 h-4" />} label="Mapas" />
          {user.role === 'DM' && (
            <NavItem href="/dm-panel" icon={<Users className="w-4 h-4" />} label="Painel DM" />
          )}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-dnd-gold/20 space-y-1">
          <NavItem href="/settings" icon={<Settings className="w-4 h-4" />} label="Configurações" />
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded font-cinzel text-sm text-dnd-stone-light/60
                       hover:text-red-400 hover:bg-red-900/10 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* ─── Main Content ──────────────────────────────── */}
      <main className="pl-64 min-h-screen p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="font-cinzel font-bold text-3xl text-dnd-gold">
            Bem-vindo, {user.username}
          </h2>
          <p className="font-merriweather text-dnd-parchment/60 mt-1">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard value={characters?.length || 0} label="Personagens" icon="⚔️" />
          <StatCard value={campaigns?.length || 0} label="Campanhas" icon="📜" />
          <StatCard value={0} label="Sessões" icon="🗓️" />
        </div>

        {/* Characters */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-cinzel font-semibold text-xl text-dnd-gold">Meus Personagens</h3>
            <Link href="/character/create" className="btn-dnd-secondary text-sm px-4 py-2 flex items-center gap-2">
              <Plus className="w-3 h-3" /> Criar Personagem
            </Link>
          </div>

          {characters?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {characters.map((char: CharacterCard) => (
                <CharacterCardComponent key={char.id} character={char} />
              ))}
            </div>
          ) : (
            <EmptyState
              message="Nenhum personagem criado ainda"
              action={{ label: 'Criar primeiro personagem', href: '/character/create' }}
            />
          )}
        </section>

        {/* Campaigns */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-cinzel font-semibold text-xl text-dnd-gold">Campanhas</h3>
            {user.role === 'DM' && (
              <Link href="/campaigns/create" className="btn-dnd-secondary text-sm px-4 py-2 flex items-center gap-2">
                <Plus className="w-3 h-3" /> Nova Campanha
              </Link>
            )}
          </div>

          {campaigns?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((c: CampaignCard) => (
                <CampaignCardComponent key={c.id} campaign={c} />
              ))}
            </div>
          ) : (
            <EmptyState
              message="Nenhuma campanha ativa"
              action={
                user.role === 'DM'
                  ? { label: 'Criar campanha', href: '/campaigns/create' }
                  : { label: 'Aguardando convite do Mestre', href: '#' }
              }
            />
          )}
        </section>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label, active }: {
  href: string; icon: React.ReactNode; label: string; active?: boolean
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded font-cinzel text-sm transition-all duration-200 ${
        active
          ? 'bg-dnd-gold/15 text-dnd-gold border border-dnd-gold/30'
          : 'text-dnd-parchment/60 hover:text-dnd-parchment hover:bg-dnd-stone/20'
      }`}
    >
      {icon}
      {label}
    </Link>
  )
}

function StatCard({ value, label, icon }: { value: number; label: string; icon: string }) {
  return (
    <div className="dnd-panel p-5 flex items-center gap-4">
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="font-cinzel font-bold text-2xl text-dnd-gold">{value}</p>
        <p className="font-merriweather text-sm text-dnd-parchment/60">{label}</p>
      </div>
    </div>
  )
}

interface CharacterCard {
  id: string; name: string; race: string; class: string; level: number
  hitPoints: number; maxHitPoints: number; avatar?: string; isAlive: boolean
}

function CharacterCardComponent({ character }: { character: CharacterCard }) {
  const hpPercent = (character.hitPoints / character.maxHitPoints) * 100

  return (
    <Link href={`/character/${character.id}`}>
      <div className="dnd-panel p-5 hover:border-dnd-gold/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-cinzel font-semibold text-dnd-parchment">{character.name}</h4>
            <p className="font-merriweather text-xs text-dnd-parchment/50">
              {character.race} • {character.class} • Nível {character.level}
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded font-cinzel ${
            character.isAlive ? 'bg-green-900/30 text-green-400 border border-green-800/30' : 'bg-red-900/30 text-red-400 border border-red-800/30'
          }`}>
            {character.isAlive ? 'Vivo' : 'Morto'}
          </span>
        </div>

        {/* HP Bar */}
        <div className="hp-bar mb-1">
          <div className="hp-fill" style={{ width: `${hpPercent}%` }} />
        </div>
        <p className="font-merriweather text-xs text-dnd-parchment/40">
          {character.hitPoints}/{character.maxHitPoints} PV
        </p>
      </div>
    </Link>
  )
}

interface CampaignCard { id: string; name: string; description?: string; isActive: boolean }

function CampaignCardComponent({ campaign }: { campaign: CampaignCard }) {
  return (
    <Link href={`/campaigns/${campaign.id}`}>
      <div className="dnd-panel p-5 hover:border-dnd-gold/50 transition-all duration-300 hover:scale-[1.01] cursor-pointer">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-cinzel font-semibold text-dnd-parchment">{campaign.name}</h4>
          <span className={`text-xs px-2 py-1 rounded font-cinzel ${
            campaign.isActive ? 'bg-dnd-gold/20 text-dnd-gold border border-dnd-gold/30' : 'bg-dnd-stone/20 text-dnd-stone-light border border-dnd-stone/30'
          }`}>
            {campaign.isActive ? 'Ativa' : 'Inativa'}
          </span>
        </div>
        {campaign.description && (
          <p className="font-merriweather text-sm text-dnd-parchment/50 line-clamp-2">{campaign.description}</p>
        )}
      </div>
    </Link>
  )
}

function EmptyState({ message, action }: {
  message: string
  action?: { label: string; href: string }
}) {
  return (
    <div className="dnd-panel p-10 text-center border-dashed">
      <p className="font-merriweather text-dnd-parchment/40 mb-4">{message}</p>
      {action && (
        <Link href={action.href} className="btn-dnd-secondary text-sm px-6 py-2">
          {action.label}
        </Link>
      )}
    </div>
  )
}
