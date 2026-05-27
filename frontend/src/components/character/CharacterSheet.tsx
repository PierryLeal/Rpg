'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Shield, Zap, BookOpen, Package, Star, ChevronDown } from 'lucide-react'

interface Character {
  id: string; name: string; race: string; class: string; subclass?: string
  level: number; background: string; alignment?: string
  strength: number; dexterity: number; constitution: number
  intelligence: number; wisdom: number; charisma: number
  hitPoints: number; maxHitPoints: number; tempHitPoints: number
  armorClass: number; initiative: number; speed: number
  hitDice: string; experiencePoints: number
  savingThrows: Record<string, boolean>
  skills: Record<string, boolean>
  inventory: InventoryItem[]
  spells: Spell[]
  features: Feature[]
  personalityTraits?: string; ideals?: string; bonds?: string; flaws?: string; backstory?: string
}

interface InventoryItem { id: string; name: string; quantity: number; weight: number; description?: string }
interface Spell { id: string; name: string; level: number; school: string; castingTime: string; range: string; duration: string; description: string; prepared: boolean }
interface Feature { id: string; name: string; source: string; description: string }

const ABILITY_NAMES: Record<string, string> = {
  strength: 'Força', dexterity: 'Destreza', constitution: 'Constituição',
  intelligence: 'Inteligência', wisdom: 'Sabedoria', charisma: 'Carisma',
}

const SKILL_MAP: Record<string, string> = {
  acrobatics: 'Acrobacia (Des)', animalHandling: 'Adestrar Animais (Sab)',
  arcana: 'Arcanismo (Int)', athletics: 'Atletismo (For)',
  deception: 'Enganação (Car)', history: 'História (Int)',
  insight: 'Intuição (Sab)', intimidation: 'Intimidação (Car)',
  investigation: 'Investigação (Int)', medicine: 'Medicina (Sab)',
  nature: 'Natureza (Int)', perception: 'Percepção (Sab)',
  performance: 'Atuação (Car)', persuasion: 'Persuasão (Car)',
  religion: 'Religião (Int)', sleightOfHand: 'Prestidigitação (Des)',
  stealth: 'Furtividade (Des)', survival: 'Sobrevivência (Sab)',
}

function getModifier(score: number) {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

function getProfBonus(level: number) {
  return Math.ceil(level / 4) + 1
}

export function CharacterSheet({ character, onUpdate }: {
  character: Character
  onUpdate?: (updates: Partial<Character>) => void
}) {
  const [activeTab, setActiveTab] = useState<'main' | 'skills' | 'spells' | 'inventory' | 'bio'>('main')
  const [currentHp, setCurrentHp] = useState(character.hitPoints)
  const [hpDelta, setHpDelta] = useState('')

  const hpPercent = (currentHp / character.maxHitPoints) * 100
  const profBonus = getProfBonus(character.level)
  const expForNextLevel = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000]

  function applyHpChange(type: 'heal' | 'damage') {
    const delta = parseInt(hpDelta)
    if (isNaN(delta)) return
    const newHp = type === 'heal'
      ? Math.min(character.maxHitPoints, currentHp + delta)
      : Math.max(0, currentHp - delta)
    setCurrentHp(newHp)
    onUpdate?.({ hitPoints: newHp })
    setHpDelta('')
  }

  const tabs = [
    { id: 'main', label: 'Principal', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'skills', label: 'Perícias', icon: <Star className="w-3.5 h-3.5" /> },
    { id: 'spells', label: 'Magias', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'inventory', label: 'Inventário', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'bio', label: 'Biografia', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ] as const

  return (
    <div className="dnd-panel max-w-4xl mx-auto">
      {/* ─── Character Header ──────────────────────────── */}
      <div className="p-6 border-b border-dnd-gold/20 bg-gradient-to-r from-dnd-deep-blue/20 to-transparent">
        <div className="flex flex-col md:flex-row gap-4 items-start">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full border-2 border-dnd-gold/40 bg-dnd-stone/40 flex items-center justify-center flex-shrink-0 glow-gold">
            <span className="font-cinzel-decorative font-bold text-2xl text-dnd-gold">
              {character.name[0]}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="font-cinzel-decorative font-bold text-2xl text-dnd-gold">{character.name}</h2>
            <p className="font-merriweather text-dnd-parchment/70 text-sm">
              {character.race} • {character.class}
              {character.subclass && ` (${character.subclass})`}
              {character.alignment && ` • ${character.alignment}`}
            </p>
            <p className="font-merriweather text-dnd-parchment/40 text-xs mt-1">
              Background: {character.background}
            </p>

            {/* XP Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs font-cinzel text-dnd-gold/60 mb-1">
                <span>Nível {character.level}</span>
                <span>{character.experiencePoints.toLocaleString()} / {expForNextLevel[character.level]?.toLocaleString()} XP</span>
              </div>
              <div className="h-1.5 bg-dnd-shadow/80 rounded-full border border-dnd-gold/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-dnd-gold/60 to-dnd-gold transition-all"
                  style={{ width: `${Math.min(100, (character.experiencePoints / (expForNextLevel[character.level] || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Core Combat Stats */}
          <div className="flex gap-3 flex-shrink-0">
            <div className="stat-box">
              <span className="stat-label">CA</span>
              <span className="stat-value">{character.armorClass}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Inic.</span>
              <span className="stat-value">{getModifier(character.dexterity)}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Vel.</span>
              <span className="stat-value">{character.speed}</span>
              <span className="stat-modifier">pés</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Prof.</span>
              <span className="stat-value">+{profBonus}</span>
            </div>
          </div>
        </div>

        {/* HP Section */}
        <div className="mt-5 p-4 rounded border border-dnd-dark-red/30 bg-dnd-dark-red/5">
          <div className="flex items-center gap-4 mb-2">
            <Heart className="w-5 h-5 text-red-400" />
            <span className="font-cinzel text-sm text-dnd-gold/70 uppercase tracking-widest">Pontos de Vida</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="hp-bar mb-1">
                <div className="hp-fill transition-all duration-700" style={{ width: `${hpPercent}%` }} />
              </div>
              <div className="flex justify-between text-xs font-cinzel">
                <span className="text-red-400">{currentHp} / {character.maxHitPoints} PV</span>
                {character.tempHitPoints > 0 && (
                  <span className="text-blue-400">+{character.tempHitPoints} temp</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={hpDelta}
                onChange={(e) => setHpDelta(e.target.value)}
                placeholder="0"
                className="input-dnd w-16 text-center text-sm"
              />
              <button onClick={() => applyHpChange('heal')} className="btn-dnd-secondary text-xs px-3 py-2 text-green-400 border-green-800/40">
                +Curar
              </button>
              <button onClick={() => applyHpChange('damage')} className="btn-dnd-secondary text-xs px-3 py-2 text-red-400 border-red-800/40">
                -Dano
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Tabs ─────────────────────────────────────── */}
      <div className="flex border-b border-dnd-gold/20 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 font-cinzel text-sm whitespace-nowrap transition-all duration-200 border-b-2 ${
              activeTab === tab.id
                ? 'border-dnd-gold text-dnd-gold bg-dnd-gold/5'
                : 'border-transparent text-dnd-parchment/50 hover:text-dnd-parchment'
            }`}
          >
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {/* ─── Tab Content ──────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
          {activeTab === 'main' && <MainTab character={character} />}
          {activeTab === 'skills' && <SkillsTab character={character} profBonus={profBonus} />}
          {activeTab === 'spells' && <SpellsTab spells={character.spells} />}
          {activeTab === 'inventory' && <InventoryTab inventory={character.inventory} />}
          {activeTab === 'bio' && <BioTab character={character} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function MainTab({ character }: { character: Character }) {
  const abilities = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'] as const

  return (
    <div className="space-y-8">
      {/* Ability Scores */}
      <section>
        <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Atributos</h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {abilities.map((ability) => {
            const score = character[ability]
            const mod = Math.floor((score - 10) / 2)
            return (
              <div key={ability} className="stat-box text-center">
                <span className="stat-label text-[10px]">{ABILITY_NAMES[ability].slice(0, 3).toUpperCase()}</span>
                <span className="stat-modifier text-lg font-cinzel font-bold text-dnd-parchment">{score}</span>
                <span className="stat-value text-base">{mod >= 0 ? `+${mod}` : mod}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Saving Throws */}
      <section>
        <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Salvaguardas</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {abilities.map((ability) => {
            const proficient = character.savingThrows[ability]
            const score = character[ability]
            const mod = Math.floor((score - 10) / 2)
            const profBonus = getProfBonus(character.level)
            const total = proficient ? mod + profBonus : mod
            return (
              <div key={ability} className="flex items-center gap-2 px-3 py-2 rounded bg-dnd-shadow/40">
                <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${proficient ? 'bg-dnd-gold border-dnd-gold' : 'bg-transparent border-dnd-stone/40'}`} />
                <span className="font-merriweather text-xs text-dnd-parchment/70 flex-1">{ABILITY_NAMES[ability]}</span>
                <span className="font-cinzel text-sm text-dnd-gold">{total >= 0 ? `+${total}` : total}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Features */}
      {character.features.length > 0 && (
        <section>
          <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Habilidades e Traços</h3>
          <div className="space-y-3">
            {character.features.map((f) => (
              <ExpandableFeature key={f.id} feature={f} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function ExpandableFeature({ feature }: { feature: Feature }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-dnd-stone/20 rounded bg-dnd-shadow/20">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-3 text-left"
      >
        <div>
          <span className="font-cinzel text-sm text-dnd-parchment">{feature.name}</span>
          <span className="ml-2 text-xs text-dnd-gold/40 font-merriweather">({feature.source})</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-dnd-gold/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <p className="px-3 pb-3 font-merriweather text-xs text-dnd-parchment/60 leading-relaxed border-t border-dnd-stone/20 pt-2">
          {feature.description}
        </p>
      )}
    </div>
  )
}

function SkillsTab({ character, profBonus }: { character: Character; profBonus: number }) {
  const abilityForSkill: Record<string, keyof Character> = {
    acrobatics: 'dexterity', animalHandling: 'wisdom', arcana: 'intelligence',
    athletics: 'strength', deception: 'charisma', history: 'intelligence',
    insight: 'wisdom', intimidation: 'charisma', investigation: 'intelligence',
    medicine: 'wisdom', nature: 'intelligence', perception: 'wisdom',
    performance: 'charisma', persuasion: 'charisma', religion: 'intelligence',
    sleightOfHand: 'dexterity', stealth: 'dexterity', survival: 'wisdom',
  }

  return (
    <div className="space-y-2">
      {Object.entries(SKILL_MAP).map(([key, label]) => {
        const abilityKey = abilityForSkill[key]
        const abilityScore = character[abilityKey] as number
        const mod = Math.floor((abilityScore - 10) / 2)
        const proficient = character.skills[key]
        const total = proficient ? mod + profBonus : mod

        return (
          <div key={key} className="flex items-center gap-3 px-3 py-2 rounded hover:bg-dnd-stone/10 transition-colors">
            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${
              proficient ? 'bg-dnd-gold border-dnd-gold' : 'bg-transparent border-dnd-stone/40'
            }`} />
            <span className="font-merriweather text-sm text-dnd-parchment/80 flex-1">{label}</span>
            <span className="font-cinzel font-semibold text-sm text-dnd-gold w-10 text-right">
              {total >= 0 ? `+${total}` : total}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function SpellsTab({ spells }: { spells: Spell[] }) {
  const byLevel = spells.reduce<Record<number, Spell[]>>((acc, s) => {
    if (!acc[s.level]) acc[s.level] = []
    acc[s.level].push(s)
    return acc
  }, {})

  if (spells.length === 0) {
    return <p className="text-center font-merriweather text-dnd-parchment/40 py-8">Este personagem não possui magias.</p>
  }

  return (
    <div className="space-y-6">
      {Object.entries(byLevel).sort(([a], [b]) => Number(a) - Number(b)).map(([level, levelSpells]) => (
        <section key={level}>
          <h4 className="font-cinzel text-dnd-gold/70 text-xs uppercase tracking-widest mb-3">
            {level === '0' ? 'Truques' : `Nível ${level}`}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {levelSpells.map((spell) => (
              <SpellCard key={spell.id} spell={spell} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function SpellCard({ spell }: { spell: Spell }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`border rounded p-3 cursor-pointer transition-all duration-200 ${
      spell.prepared ? 'border-dnd-magic-purple/40 bg-dnd-magic-purple/5 glow-magic' : 'border-dnd-stone/20'
    }`} onClick={() => setOpen(!open)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="font-cinzel text-sm text-dnd-parchment">{spell.name}</p>
          <p className="font-merriweather text-xs text-dnd-parchment/40">{spell.school} • {spell.castingTime}</p>
        </div>
        <div className={`w-2.5 h-2.5 rounded-full mt-1 ${spell.prepared ? 'bg-dnd-magic-purple' : 'bg-dnd-stone/30'}`} />
      </div>
      {open && (
        <div className="mt-2 pt-2 border-t border-dnd-stone/20 text-xs font-merriweather text-dnd-parchment/60 space-y-1">
          <p><span className="text-dnd-gold/60">Alcance:</span> {spell.range}</p>
          <p><span className="text-dnd-gold/60">Duração:</span> {spell.duration}</p>
          <p className="mt-1">{spell.description}</p>
        </div>
      )}
    </div>
  )
}

function InventoryTab({ inventory }: { inventory: InventoryItem[] }) {
  const totalWeight = inventory.reduce((sum, i) => sum + i.weight * i.quantity, 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="font-merriweather text-xs text-dnd-parchment/40">
          Peso total: {totalWeight} lb
        </p>
      </div>
      {inventory.length === 0 ? (
        <p className="text-center font-merriweather text-dnd-parchment/40 py-8">Inventário vazio</p>
      ) : (
        <div className="space-y-2">
          {inventory.map((item) => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 rounded border border-dnd-stone/20 bg-dnd-shadow/20">
              <div className="flex-1">
                <p className="font-cinzel text-sm text-dnd-parchment">{item.name}</p>
                {item.description && (
                  <p className="font-merriweather text-xs text-dnd-parchment/40">{item.description}</p>
                )}
              </div>
              <span className="text-xs font-merriweather text-dnd-parchment/40">x{item.quantity}</span>
              <span className="text-xs font-merriweather text-dnd-stone-light/40">{item.weight} lb</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function BioTab({ character }: { character: Character }) {
  return (
    <div className="space-y-6 font-merriweather">
      {[
        { label: 'Traços de Personalidade', value: character.personalityTraits },
        { label: 'Ideais', value: character.ideals },
        { label: 'Vínculos', value: character.bonds },
        { label: 'Defeitos', value: character.flaws },
        { label: 'História', value: character.backstory },
      ].map(({ label, value }) => value ? (
        <section key={label}>
          <h4 className="font-cinzel text-dnd-gold/70 text-xs uppercase tracking-widest mb-2">{label}</h4>
          <p className="text-dnd-parchment/70 text-sm leading-relaxed">{value}</p>
        </section>
      ) : null)}
    </div>
  )
}
