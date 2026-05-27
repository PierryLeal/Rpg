import Link from 'next/link'
import { Sword, Shield, Map, Users, Scroll, Star } from 'lucide-react'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-dnd-dark-bg overflow-hidden">
      {/* ─── Hero Section ──────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4">
        {/* Background atmosphere */}
        <div className="absolute inset-0 bg-gradient-radial from-dnd-deep-blue/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dnd-dark-bg" />

        {/* Decorative runes */}
        <div className="absolute top-10 left-10 text-dnd-gold/10 text-8xl font-cinzel select-none">ᚠ</div>
        <div className="absolute top-20 right-16 text-dnd-gold/10 text-6xl font-cinzel select-none">ᚢ</div>
        <div className="absolute bottom-40 left-20 text-dnd-gold/10 text-7xl font-cinzel select-none">ᚦ</div>
        <div className="absolute bottom-20 right-10 text-dnd-gold/10 text-9xl font-cinzel select-none">ᚨ</div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Logo/Brand */}
          <div className="mb-6 flex justify-center">
            <div className="flex items-center gap-3 px-6 py-2 border border-dnd-gold/30 rounded-full bg-dnd-gold/5">
              <span className="text-dnd-gold text-sm font-cinzel tracking-widest uppercase">Taverna Digital</span>
            </div>
          </div>

          <h1 className="font-cinzel-decorative font-bold text-5xl md:text-7xl text-dnd-gold mb-4 leading-tight"
              style={{ textShadow: '0 0 40px rgba(201, 168, 76, 0.4)' }}>
            Dungeons
            <br />
            <span className="text-dnd-parchment">&</span>
            <br />
            Dragons
          </h1>

          <div className="dnd-divider max-w-xs mx-auto my-6">
            <span className="text-dnd-gold/60 text-lg">⚔</span>
          </div>

          <p className="font-merriweather text-dnd-parchment/80 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            A plataforma definitiva para suas aventuras de RPG de mesa. Crie personagens épicos,
            explore mapas isométricos imersivos e aventure-se com seus amigos em tempo real.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-dnd-primary text-lg px-10 py-4 animate-glow-pulse">
              Iniciar Aventura
            </Link>
            <Link href="/login" className="btn-dnd-secondary text-lg px-10 py-4">
              Entrar na Taverna
            </Link>
          </div>

          <p className="mt-6 text-dnd-stone-light/60 font-merriweather text-sm">
            Gratuito para começar • Sem necessidade de cartão
          </p>
        </div>

        {/* Scroll down indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-dnd-gold/40 animate-bounce">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 16l-6-6h12l-6 6z" />
          </svg>
        </div>
      </section>

      {/* ─── Features Section ──────────────────────────── */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="dnd-title text-4xl mb-4">O que te espera</h2>
            <div className="dnd-divider max-w-sm mx-auto">
              <span className="text-dnd-gold/40 text-sm">✦</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Scroll className="w-8 h-8" />}
              title="Fichas Completas"
              description="Crie personagens com raças, classes, atributos, magias e inventário seguindo o manual oficial D&D 5e."
              color="gold"
            />
            <FeatureCard
              icon={<Map className="w-8 h-8" />}
              title="Editor de Mapas"
              description="Construa cenários isométricos épicos com tiles, objetos, névoa de guerra e iluminação dinâmica."
              color="blue"
            />
            <FeatureCard
              icon={<Users className="w-8 h-8" />}
              title="Jogo em Tempo Real"
              description="Conecte jogadores e mestres em sessões ao vivo com chat, dados e sincronização instantânea."
              color="purple"
            />
            <FeatureCard
              icon={<Sword className="w-8 h-8" />}
              title="Painel do Mestre"
              description="Controle completo da sessão: monstros, encontros, iluminação, névoa e notas secretas."
              color="red"
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8" />}
              title="Bestiário D&D"
              description="Acesso ao bestiário oficial com estatísticas de monstros e loot tables para encontros balanceados."
              color="green"
            />
            <FeatureCard
              icon={<Star className="w-8 h-8" />}
              title="Marketplace"
              description="Explore e compartilhe módulos, mapas e aventuras criados pela comunidade."
              color="gold"
            />
          </div>
        </div>
      </section>

      {/* ─── Classes Preview ───────────────────────────── */}
      <section className="py-24 px-4 bg-gradient-to-b from-transparent to-dnd-deep-blue/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="dnd-title text-4xl mb-4">Escolha seu Destino</h2>
            <p className="dnd-text text-dnd-parchment/60 max-w-xl mx-auto">
              12 classes, 9 raças e centenas de combinações aguardam por você
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {CLASSES_PREVIEW.map((cls) => (
              <div key={cls.name}
                   className="dnd-panel p-4 text-center hover:border-dnd-gold/60 transition-all duration-300 cursor-pointer group hover:scale-105">
                <div className="text-4xl mb-2">{cls.emoji}</div>
                <p className="font-cinzel text-sm text-dnd-gold/80 group-hover:text-dnd-gold">{cls.name}</p>
                <p className="font-merriweather text-xs text-dnd-parchment/40 mt-1">{cls.hitDie}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ───────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center dnd-panel p-12">
          <h2 className="dnd-title text-3xl mb-4">Pronto para a Aventura?</h2>
          <p className="dnd-text text-dnd-parchment/70 mb-8">
            Junte-se a milhares de aventureiros e mestres na maior plataforma de D&D em português.
          </p>
          <Link href="/register" className="btn-dnd-primary text-lg px-12 py-4">
            Criar Conta Gratuita
          </Link>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────── */}
      <footer className="border-t border-dnd-gold/20 py-8 px-4 text-center">
        <p className="font-cinzel text-dnd-gold/40 text-sm">
          Taverna Digital © 2026 • Não afiliado à Wizards of the Coast
        </p>
      </footer>
    </main>
  )
}

function FeatureCard({ icon, title, description, color }: {
  icon: React.ReactNode
  title: string
  description: string
  color: 'gold' | 'blue' | 'purple' | 'red' | 'green'
}) {
  const colors = {
    gold: 'text-dnd-gold border-dnd-gold/30 hover:border-dnd-gold/60',
    blue: 'text-blue-400 border-blue-900/30 hover:border-blue-500/50',
    purple: 'text-purple-400 border-purple-900/30 hover:border-purple-500/50',
    red: 'text-red-400 border-red-900/30 hover:border-red-500/50',
    green: 'text-green-400 border-green-900/30 hover:border-green-500/50',
  }

  return (
    <div className={`dnd-panel p-6 transition-all duration-300 ${colors[color]} hover:scale-[1.02]`}>
      <div className="mb-4">{icon}</div>
      <h3 className="font-cinzel font-semibold text-dnd-parchment mb-2">{title}</h3>
      <p className="font-merriweather text-sm text-dnd-parchment/60 leading-relaxed">{description}</p>
    </div>
  )
}

const CLASSES_PREVIEW = [
  { name: 'Bárbaro', emoji: '⚔️', hitDie: 'd12' },
  { name: 'Bardo', emoji: '🎵', hitDie: 'd8' },
  { name: 'Clérigo', emoji: '✝️', hitDie: 'd8' },
  { name: 'Druida', emoji: '🌿', hitDie: 'd8' },
  { name: 'Guerreiro', emoji: '🛡️', hitDie: 'd10' },
  { name: 'Monge', emoji: '👊', hitDie: 'd8' },
  { name: 'Paladino', emoji: '⚡', hitDie: 'd10' },
  { name: 'Patrulheiro', emoji: '🏹', hitDie: 'd10' },
  { name: 'Ladino', emoji: '🗡️', hitDie: 'd8' },
  { name: 'Feiticeiro', emoji: '🔥', hitDie: 'd6' },
  { name: 'Bruxo', emoji: '🌙', hitDie: 'd8' },
  { name: 'Mago', emoji: '📖', hitDie: 'd6' },
]
