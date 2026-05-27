'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import { useSocket } from '@/hooks/useSocket'
import { useMapSubscribe } from '@/hooks/useMapSync'
import { IsometricMap, type MapCell, type Token } from '@/components/map/IsometricMap'
import { DiceRoller } from '@/components/dice/DiceRoller'
import { DMPanel } from '@/components/dm/DMPanel'
import { ChatBox } from '@/components/game/ChatBox'
import { CharacterCreatorModal } from '@/components/CharacterCreatorModal'
import type { CharacterAppearance } from '@/lib/character'
import { Users, Skull, ChevronLeft, Wifi, WifiOff, UserRound } from 'lucide-react'

type SidePanel = 'chat' | 'dice' | 'dm' | null

// Sample map data
function generateSampleMap(w: number, h: number): MapCell[][] {
  const types = ['grass', 'grass', 'grass', 'dirt', 'stone', 'water'] as const
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => ({
      x, y,
      type: x === 0 || x === w - 1 || y === 0 || y === h - 1 ? 'dungeon-wall'
            : x > 4 && x < 8 && y > 3 && y < 7 ? 'water'
            : types[Math.floor(Math.random() * types.length)],
      elevation: 0,
      foggy: x > 10 || y > 8,
    }))
  )
}

const SAMPLE_TOKENS: Token[] = [
  { id: 'hero1', x: 3, y: 3, label: 'Gu', color: '#4a90d9', isPlayer: true, hp: 36, maxHp: 36 },
  { id: 'hero2', x: 4, y: 3, label: 'Ma', color: '#9b59b6', isPlayer: true, hp: 14, maxHp: 14 },
  { id: 'hero3', x: 3, y: 4, label: 'Cl', color: '#f39c12', isPlayer: true, hp: 28, maxHp: 32 },
  { id: 'enemy1', x: 9, y: 5, label: 'Gb', color: '#c0392b', isPlayer: false, hp: 7, maxHp: 7 },
  { id: 'enemy2', x: 10, y: 6, label: 'Gb', color: '#c0392b', isPlayer: false, hp: 4, maxHp: 7 },
]

export default function GameSessionPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.id as string
  const { user } = useAuthStore()
  const { socket, connected } = useSocket(sessionId)
  const isDM = user?.role === 'DM'

  const [activePanel,    setActivePanel]    = useState<SidePanel>('chat')
  const [showCharacter,  setShowCharacter]  = useState(false)
  const [fallbackCells]                     = useState(() => generateSampleMap(18, 12))
  const [tokens,         setTokens]         = useState<Token[]>(SAMPLE_TOKENS)

  // Load persisted character appearance from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`character-${sessionId}`)
    if (saved) {
      try {
        const app: CharacterAppearance = JSON.parse(saved)
        setTokens(prev => prev.map(t =>
          t.isPlayer && t.id === `hero-${user?.id ?? 'me'}` ? { ...t, appearance: app, label: app.name.slice(0, 2).toUpperCase() || t.label } : t
        ))
      } catch { /* ignore */ }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId])

  const saveCharacter = useCallback((app: CharacterAppearance) => {
    localStorage.setItem(`character-${sessionId}`, JSON.stringify(app))
    // Update the player's own token with the new appearance
    setTokens(prev => prev.map(t =>
      t.isPlayer && (t.id === `hero-${user?.id ?? 'me'}` || t.id === 'hero1')
        ? { ...t, appearance: app, label: app.name.slice(0, 2).toUpperCase() || t.label }
        : t
    ))
  }, [sessionId, user?.id])

  // Subscribe to live map updates from the DM
  const { cells: liveCells, connected: mapConnected } = useMapSubscribe(sessionId)
  const mapCells = liveCells ?? fallbackCells

  useEffect(() => {
    if (!user) router.push('/login')
  }, [user, router])

  if (!user) return null

  return (
    <div className="h-screen bg-dnd-dark-bg flex flex-col overflow-hidden">
      {/* ─── Top Bar ─────────────────────────────────── */}
      <header className="h-10 flex-shrink-0 border-b border-dnd-gold/20 flex items-center px-4 gap-3 bg-dnd-dark-bg/95 z-50">
        <button onClick={() => router.push('/dashboard')}
          className="flex items-center gap-1.5 text-dnd-parchment/50 hover:text-dnd-gold transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span className="font-cinzel text-xs">Sair</span>
        </button>

        <div className="h-4 w-px bg-dnd-gold/20" />

        <span className="font-cinzel text-sm text-dnd-gold">Sessão #{sessionId.slice(-6)}</span>

        <div className="flex items-center gap-3 ml-auto">
          {mapConnected && (
            <span className="font-cinzel text-[10px] text-dnd-gold/60 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-dnd-gold/60 animate-pulse inline-block" />
              Mapa ao vivo
            </span>
          )}
          {!isDM && (
            <button
              onClick={() => setShowCharacter(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-dnd-gold/35 text-dnd-gold/80 hover:bg-dnd-gold/10 hover:text-dnd-gold transition-all"
            >
              <UserRound className="w-3.5 h-3.5" />
              <span className="font-cinzel text-[10px]">Personagem</span>
            </button>
          )}
          {connected ? (
            <><Wifi className="w-3.5 h-3.5 text-green-400" /><span className="font-cinzel text-xs text-green-400">Conectado</span></>
          ) : (
            <><WifiOff className="w-3.5 h-3.5 text-red-400" /><span className="font-cinzel text-xs text-red-400">Desconectado</span></>
          )}
        </div>
      </header>

      {/* ─── Main Layout ─────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map area */}
        <main className="flex-1 relative overflow-hidden">
          <IsometricMap
            width={mapCells[0]?.length ?? 18}
            height={mapCells.length}
            tileSize={72}
            cells={mapCells}
            tokens={tokens}
            isDM={isDM}
            onCellClick={(x, y) => {
              if (isDM) {
                socket?.emit('move-token', { sessionId, tokenId: 'hero1', x, y })
              }
            }}
          />

          {/* Map overlay toolbar */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <PanelToggle
              icon={<Users className="w-4 h-4" />}
              label="Chat"
              active={activePanel === 'chat'}
              onClick={() => setActivePanel(p => p === 'chat' ? null : 'chat')}
            />
            <PanelToggle
              icon={<span className="text-sm">🎲</span>}
              label="Dados"
              active={activePanel === 'dice'}
              onClick={() => setActivePanel(p => p === 'dice' ? null : 'dice')}
            />
            {isDM && (
              <PanelToggle
                icon={<Skull className="w-4 h-4" />}
                label="DM"
                active={activePanel === 'dm'}
                onClick={() => setActivePanel(p => p === 'dm' ? null : 'dm')}
              />
            )}
          </div>
        </main>

        {/* Side panel */}
        {activePanel && (
          <aside className="w-80 flex-shrink-0 border-l border-dnd-gold/20 flex flex-col overflow-hidden">
            {activePanel === 'chat' && (
              <ChatBox sessionId={sessionId} socket={socket} />
            )}
            {activePanel === 'dice' && (
              <DiceRoller
                onRoll={(result) => {
                  socket?.emit('roll-dice', {
                    sessionId,
                    formula: result.formula,
                    label: result.label,
                    isPrivate: result.isPrivate,
                  })
                }}
              />
            )}
            {activePanel === 'dm' && isDM && (
              <DMPanel />
            )}
          </aside>
        )}
      </div>

      {/* ─── Character Creator ───────────────────────── */}
      {showCharacter && (
        <CharacterCreatorModal
          initial={tokens.find(t => t.isPlayer)?.appearance}
          onSave={saveCharacter}
          onClose={() => setShowCharacter(false)}
        />
      )}

      {/* ─── Bottom Quick Bar ─────────────────────────── */}
      <div className="h-10 flex-shrink-0 border-t border-dnd-gold/10 bg-dnd-dark-bg/95 flex items-center px-4 gap-4">
        {/* Quick dice row */}
        <div className="flex gap-1">
          {['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map(die => (
            <button
              key={die}
              onClick={() => {
                const sides = parseInt(die.replace('d', ''))
                const result = Math.floor(Math.random() * sides) + 1
                socket?.emit('roll-dice', { sessionId, formula: `1${die}`, label: die })
              }}
              className="px-2 py-0.5 rounded font-cinzel text-[10px] border border-dnd-stone/20 text-dnd-parchment/50 hover:border-dnd-gold/50 hover:text-dnd-gold transition-all"
            >
              {die}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex gap-2">
            {SAMPLE_TOKENS.filter(t => t.isPlayer).map(t => (
              <div key={t.id} className="flex items-center gap-1">
                <div className="w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-cinzel"
                     style={{ borderColor: t.color, color: t.color }}>
                  {t.label}
                </div>
                <div className="w-12 h-1.5 rounded-full bg-dnd-shadow/80">
                  <div className="h-full rounded-full bg-green-500"
                       style={{ width: `${(t.hp! / t.maxHp!) * 100}%`, background: t.hp! / t.maxHp! > 0.5 ? '#22c55e' : '#ef4444' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PanelToggle({ icon, label, active, onClick }: {
  icon: React.ReactNode; label: string; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`w-9 h-9 rounded flex items-center justify-center border transition-all duration-150 ${
        active ? 'bg-dnd-gold/15 border-dnd-gold/50 text-dnd-gold shadow-dnd' : 'bg-dnd-dark-bg/80 border-dnd-stone/30 text-dnd-parchment/50 hover:border-dnd-gold/30 hover:text-dnd-parchment'
      }`}
    >
      {icon}
    </button>
  )
}
