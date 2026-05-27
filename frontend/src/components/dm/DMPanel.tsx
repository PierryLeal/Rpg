'use client'

import { useState } from 'react'
import { Skull, Plus, Swords, ChevronDown, ChevronUp, Eye, EyeOff, Zap } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// D&D 5e Monsters (sample subset)
const MONSTERS = [
  { id: 'goblin', name: 'Goblin', cr: '1/4', hp: 7, ac: 15, speed: 30, str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8, type: 'Humanoid', size: 'Pequeno', attacks: [{ name: 'Cimitarra', bonus: 4, damage: '1d6+2', type: 'cortante' }] },
  { id: 'orc', name: 'Orc', cr: '1/2', hp: 15, ac: 13, speed: 30, str: 16, dex: 12, con: 16, int: 7, wis: 11, cha: 10, type: 'Humanoid', size: 'Médio', attacks: [{ name: 'Machadão', bonus: 5, damage: '1d12+3', type: 'cortante' }] },
  { id: 'skeleton', name: 'Esqueleto', cr: '1/4', hp: 13, ac: 13, speed: 30, str: 10, dex: 14, con: 15, int: 6, wis: 8, cha: 5, type: 'Morto-vivo', size: 'Médio', attacks: [{ name: 'Shortbow', bonus: 4, damage: '1d6+2', type: 'perfurante' }] },
  { id: 'zombie', name: 'Zumbi', cr: '1/4', hp: 22, ac: 8, speed: 20, str: 13, dex: 6, con: 16, int: 3, wis: 6, cha: 5, type: 'Morto-vivo', size: 'Médio', attacks: [{ name: 'Esmurrar', bonus: 3, damage: '1d6+1', type: 'concussão' }] },
  { id: 'wolf', name: 'Lobo', cr: '1/4', hp: 11, ac: 13, speed: 40, str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6, type: 'Besta', size: 'Médio', attacks: [{ name: 'Mordida', bonus: 4, damage: '2d4+2', type: 'perfurante' }] },
  { id: 'bandit', name: 'Bandido', cr: '1/8', hp: 11, ac: 12, speed: 30, str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10, type: 'Humanoid', size: 'Médio', attacks: [{ name: 'Espada Curta', bonus: 3, damage: '1d6+1', type: 'perfurante' }] },
  { id: 'troll', name: 'Troll', cr: '5', hp: 84, ac: 15, speed: 30, str: 18, dex: 13, con: 20, int: 7, wis: 9, cha: 7, type: 'Gigante', size: 'Grande', attacks: [{ name: 'Mordida', bonus: 7, damage: '1d6+4', type: 'perfurante' }, { name: 'Garras', bonus: 7, damage: '2d6+4', type: 'cortante' }] },
  { id: 'dragon-young-red', name: 'Dragão Vermelho Jovem', cr: '10', hp: 178, ac: 18, speed: 40, str: 23, dex: 10, con: 21, int: 14, wis: 11, cha: 19, type: 'Dragão', size: 'Grande', attacks: [{ name: 'Mordida', bonus: 10, damage: '2d10+6', type: 'perfurante' }, { name: 'Sopro de Fogo', bonus: 0, damage: '12d6', type: 'fogo' }] },
]

interface ActiveMonster {
  id: string
  instanceId: string
  name: string
  maxHp: number
  currentHp: number
  ac: number
  initiative: number
  conditions: string[]
}

interface InitiativeEntry {
  id: string
  name: string
  initiative: number
  isPlayer: boolean
  hp?: number
  maxHp?: number
  conditions: string[]
}

const CONDITIONS = ['Amedrontado', 'Cego', 'Encantado', 'Envenenado', 'Incapacitado', 'Paralisado', 'Petrificado', 'Preso', 'Surdo', 'Inconsciente']

export function DMPanel() {
  const [activeTab, setActiveTab] = useState<'monsters' | 'initiative' | 'notes'>('monsters')
  const [activeMonsters, setActiveMonsters] = useState<ActiveMonster[]>([])
  const [initiative, setInitiative] = useState<InitiativeEntry[]>([])
  const [currentTurn, setCurrentTurn] = useState(0)
  const [round, setRound] = useState(1)
  const [dmNotes, setDmNotes] = useState('')
  const [search, setSearch] = useState('')

  const filteredMonsters = MONSTERS.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.type.toLowerCase().includes(search.toLowerCase())
  )

  function spawnMonster(monster: typeof MONSTERS[0]) {
    const instance: ActiveMonster = {
      id: monster.id,
      instanceId: `${monster.id}-${Date.now()}`,
      name: monster.name,
      maxHp: monster.hp,
      currentHp: monster.hp,
      ac: monster.ac,
      initiative: Math.floor(Math.random() * 20) + 1 + Math.floor((monster.dex - 10) / 2),
      conditions: [],
    }
    setActiveMonsters(prev => [...prev, instance])
  }

  function changeHp(instanceId: string, delta: number) {
    setActiveMonsters(prev => prev.map(m =>
      m.instanceId === instanceId
        ? { ...m, currentHp: Math.max(0, Math.min(m.maxHp, m.currentHp + delta)) }
        : m
    ))
  }

  function removeMonster(instanceId: string) {
    setActiveMonsters(prev => prev.filter(m => m.instanceId !== instanceId))
  }

  function addToInitiative(name: string, initRoll: number, isPlayer = false) {
    setInitiative(prev =>
      [...prev, { id: crypto.randomUUID(), name, initiative: initRoll, isPlayer, conditions: [] }]
        .sort((a, b) => b.initiative - a.initiative)
    )
  }

  function nextTurn() {
    setCurrentTurn(t => {
      const next = (t + 1) % initiative.length
      if (next === 0) setRound(r => r + 1)
      return next
    })
  }

  return (
    <div className="dnd-panel flex flex-col h-full">
      <div className="p-4 border-b border-dnd-gold/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skull className="w-5 h-5 text-dnd-dark-red" />
          <h3 className="font-cinzel font-bold text-dnd-gold">Painel do Mestre</h3>
        </div>
        {round > 1 && (
          <span className="font-cinzel text-xs text-dnd-gold/60 border border-dnd-gold/20 px-2 py-0.5 rounded">
            Rodada {round}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dnd-gold/10">
        {[
          { id: 'monsters', label: 'Monstros' },
          { id: 'initiative', label: `Iniciativa${initiative.length ? ` (${initiative.length})` : ''}` },
          { id: 'notes', label: 'Notas DM' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex-1 py-2 font-cinzel text-xs transition-all ${
              activeTab === tab.id ? 'text-dnd-gold border-b-2 border-dnd-gold' : 'text-dnd-parchment/40 hover:text-dnd-parchment/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Monsters Tab */}
        {activeTab === 'monsters' && (
          <div className="p-3 space-y-3">
            {/* Active monsters */}
            {activeMonsters.length > 0 && (
              <div>
                <p className="font-cinzel text-[10px] text-dnd-dark-red uppercase tracking-widest mb-2">Em Combate</p>
                <div className="space-y-2">
                  {activeMonsters.map(monster => (
                    <ActiveMonsterCard
                      key={monster.instanceId}
                      monster={monster}
                      onHpChange={(delta) => changeHp(monster.instanceId, delta)}
                      onRemove={() => removeMonster(monster.instanceId)}
                      onAddToInitiative={() => addToInitiative(monster.name, monster.initiative)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Bestiary */}
            <div>
              <p className="font-cinzel text-[10px] text-dnd-gold/50 uppercase tracking-widest mb-2">Bestiário</p>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar monstro..."
                className="input-dnd text-sm mb-3"
              />
              <div className="space-y-1">
                {filteredMonsters.map(monster => (
                  <MonsterEntry key={monster.id} monster={monster} onSpawn={() => spawnMonster(monster)} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Initiative Tab */}
        {activeTab === 'initiative' && (
          <div className="p-3">
            {initiative.length > 0 ? (
              <>
                <div className="space-y-2 mb-4">
                  {initiative.map((entry, index) => (
                    <div
                      key={entry.id}
                      className={`flex items-center gap-3 p-3 rounded border transition-all ${
                        index === currentTurn
                          ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                          : 'border-dnd-stone/20'
                      }`}
                    >
                      <span className={`font-cinzel font-bold text-lg w-8 text-center ${index === currentTurn ? 'text-dnd-gold' : 'text-dnd-parchment/50'}`}>
                        {entry.initiative}
                      </span>
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${entry.isPlayer ? 'bg-blue-400' : 'bg-red-500'}`} />
                      <span className={`font-cinzel text-sm flex-1 ${index === currentTurn ? 'text-dnd-gold' : 'text-dnd-parchment/70'}`}>
                        {entry.name}
                      </span>
                      {index === currentTurn && (
                        <span className="font-cinzel text-[10px] text-dnd-gold animate-pulse">◀ VEZ</span>
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={nextTurn} className="btn-dnd-primary w-full flex items-center justify-center gap-2">
                  <Swords className="w-4 h-4" /> Próximo Turno
                </button>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="font-merriweather text-dnd-parchment/40 text-sm mb-4">Nenhum combatente na iniciativa</p>
                <button
                  onClick={() => {
                    addToInitiative('Jogador 1', Math.floor(Math.random() * 20) + 1, true)
                    addToInitiative('Goblin', Math.floor(Math.random() * 20) + 1, false)
                    addToInitiative('Goblin 2', Math.floor(Math.random() * 20) + 1, false)
                  }}
                  className="btn-dnd-secondary text-sm px-4 py-2"
                >
                  Iniciar Combate de Exemplo
                </button>
              </div>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="p-3">
            <p className="font-cinzel text-[10px] text-dnd-gold/50 uppercase tracking-widest mb-2">
              Notas Secretas do Mestre
            </p>
            <textarea
              value={dmNotes}
              onChange={e => setDmNotes(e.target.value)}
              placeholder="Anotações, pistas, segredos, NPCs... Somente você pode ver isso."
              className="input-dnd resize-none w-full"
              rows={12}
            />
            <p className="font-merriweather text-[10px] text-dnd-parchment/30 mt-2">
              🔒 Visível apenas para o Mestre
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function MonsterEntry({ monster, onSpawn }: { monster: typeof MONSTERS[0]; onSpawn: () => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border border-dnd-stone/20 rounded bg-dnd-shadow/20">
      <div className="flex items-center gap-2 p-2">
        <button onClick={() => setExpanded(!expanded)} className="flex-1 flex items-center gap-2 text-left">
          <span className={`font-cinzel text-xs font-semibold ${expanded ? 'text-dnd-gold' : 'text-dnd-parchment/80'}`}>
            {monster.name}
          </span>
          <span className="text-[10px] font-merriweather text-dnd-parchment/30">{monster.type} • CR {monster.cr}</span>
          {expanded ? <ChevronUp className="w-3 h-3 ml-auto text-dnd-gold/40" /> : <ChevronDown className="w-3 h-3 ml-auto text-dnd-parchment/30" />}
        </button>
        <button
          onClick={onSpawn}
          className="btn-dnd-danger text-[10px] px-2 py-1 flex items-center gap-1"
        >
          <Plus className="w-3 h-3" /> Invocar
        </button>
      </div>

      {expanded && (
        <div className="px-3 pb-3 border-t border-dnd-stone/10 pt-2 text-xs font-merriweather text-dnd-parchment/60 space-y-1">
          <div className="flex gap-3">
            <span>❤️ {monster.hp} PV</span>
            <span>🛡️ CA {monster.ac}</span>
            <span>🏃 {monster.speed} pés</span>
            <span>📏 {monster.size}</span>
          </div>
          <div className="flex gap-2 flex-wrap mt-1">
            {monster.attacks.map((atk, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-dnd-dark-red/20 border border-dnd-dark-red/20 text-dnd-parchment/70">
                {atk.name}: +{atk.bonus} | {atk.damage} {atk.type}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ActiveMonsterCard({ monster, onHpChange, onRemove, onAddToInitiative }: {
  monster: ActiveMonster
  onHpChange: (delta: number) => void
  onRemove: () => void
  onAddToInitiative: () => void
}) {
  const [dmgInput, setDmgInput] = useState('')
  const hpPct = monster.currentHp / monster.maxHp

  return (
    <div className={`border rounded p-3 ${monster.currentHp === 0 ? 'border-dnd-stone/20 opacity-60' : 'border-dnd-dark-red/40 bg-dnd-dark-red/5'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="font-cinzel text-sm text-dnd-parchment">{monster.name}</span>
        <div className="flex gap-1">
          <button onClick={onAddToInitiative} className="p-1 text-dnd-gold/40 hover:text-dnd-gold transition-colors" title="Adicionar à iniciativa">
            <Zap className="w-3.5 h-3.5" />
          </button>
          <button onClick={onRemove} className="p-1 text-dnd-stone-light/40 hover:text-red-400 transition-colors" title="Remover">
            ✕
          </button>
        </div>
      </div>

      {/* HP */}
      <div className="h-1.5 bg-dnd-shadow/80 rounded-full mb-1 border border-dnd-dark-red/20">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${(hpPct) * 100}%`,
            background: hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#f59e0b' : '#ef4444',
          }}
        />
      </div>
      <p className="font-cinzel text-xs text-dnd-parchment/50 mb-2">
        {monster.currentHp}/{monster.maxHp} PV • CA {monster.ac}
      </p>

      {/* HP controls */}
      <div className="flex gap-1">
        <input
          type="number"
          value={dmgInput}
          onChange={e => setDmgInput(e.target.value)}
          placeholder="0"
          className="input-dnd w-14 text-center text-xs py-1"
        />
        <button onClick={() => { onHpChange(parseInt(dmgInput) || 0); setDmgInput('') }}
          className="btn-dnd-secondary text-[10px] px-2 py-1 text-green-400 border-green-800/40">
          +Curar
        </button>
        <button onClick={() => { onHpChange(-(parseInt(dmgInput) || 0)); setDmgInput('') }}
          className="btn-dnd-secondary text-[10px] px-2 py-1 text-red-400 border-red-800/40">
          -Dano
        </button>
      </div>
    </div>
  )
}
