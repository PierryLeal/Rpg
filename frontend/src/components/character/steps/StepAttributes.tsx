'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import type { CharacterDraft } from '@/app/character/create/page'

type Ability = 'strength' | 'dexterity' | 'constitution' | 'intelligence' | 'wisdom' | 'charisma'

const ABILITIES: { key: Ability; label: string; abbr: string; desc: string }[] = [
  { key: 'strength', label: 'Força', abbr: 'FOR', desc: 'Poder físico, combate corpo a corpo' },
  { key: 'dexterity', label: 'Destreza', abbr: 'DES', desc: 'Agilidade, CA, ataques à distância' },
  { key: 'constitution', label: 'Constituição', abbr: 'CON', desc: 'Resistência, pontos de vida' },
  { key: 'intelligence', label: 'Inteligência', abbr: 'INT', desc: 'Conhecimento, magias arcanas' },
  { key: 'wisdom', label: 'Sabedoria', abbr: 'SAB', desc: 'Percepção, magias divinas' },
  { key: 'charisma', label: 'Carisma', abbr: 'CAR', desc: 'Influência social, magias de encanto' },
]

// Standard Array: 15, 14, 13, 12, 10, 8
const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8]

// Point Buy pool = 27 points
const POINT_COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }

function roll4d6DropLowest(): number {
  const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1)
  rolls.sort((a, b) => a - b)
  return rolls.slice(1).reduce((s, r) => s + r, 0)
}

function getMod(score: number): string {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

interface Props { draft: CharacterDraft; update: (p: Partial<CharacterDraft>) => void }

export function StepAttributes({ draft, update }: Props) {
  const [method, setMethod] = useState<'standard' | 'pointbuy' | 'roll'>('standard')
  const [rolledScores, setRolledScores] = useState<number[]>([])
  const [standardAssign, setStandardAssign] = useState<Record<Ability, number>>({
    strength: 0, dexterity: 0, constitution: 0, intelligence: 0, wisdom: 0, charisma: 0,
  })

  // Point-buy local state
  const scores: Record<Ability, number> = {
    strength: draft.strength, dexterity: draft.dexterity, constitution: draft.constitution,
    intelligence: draft.intelligence, wisdom: draft.wisdom, charisma: draft.charisma,
  }
  const pointsSpent = Object.values(scores).reduce((s, v) => s + (POINT_COST[v] ?? 0), 0)
  const pointsLeft = 27 - pointsSpent

  function setScore(key: Ability, val: number) {
    update({ [key]: val })
  }

  function rollAll() {
    const rolled = ABILITIES.map(() => roll4d6DropLowest())
    setRolledScores(rolled)
    ABILITIES.forEach((a, i) => setScore(a.key, rolled[i]))
  }

  function rerollOne(index: number) {
    const val = roll4d6DropLowest()
    const newRolled = [...rolledScores]
    newRolled[index] = val
    setRolledScores(newRolled)
    setScore(ABILITIES[index].key, val)
  }

  function applyStandard(ability: Ability, score: number) {
    const current = standardAssign[ability]
    const newAssign = { ...standardAssign }
    // Free the old value
    if (current !== 0) {
      // allow reassigning
    }
    newAssign[ability] = score
    setStandardAssign(newAssign)
    update({ [ability]: score })
  }

  const usedStandardScores = Object.values(standardAssign).filter(v => v > 0)

  return (
    <div>
      <div className="mb-6">
        <h2 className="dnd-title text-2xl mb-1">Distribuir Atributos</h2>
        <p className="font-merriweather text-dnd-parchment/60 text-sm">
          Escolha o método e distribua os atributos base de <span className="text-dnd-gold">{draft.name || 'seu personagem'}</span>.
        </p>
      </div>

      {/* Method selector */}
      <div className="flex gap-3 mb-6">
        {(['standard', 'pointbuy', 'roll'] as const).map(m => (
          <button
            key={m}
            onClick={() => setMethod(m)}
            className={`px-4 py-2 rounded font-cinzel text-sm border-2 transition-all duration-200 ${
              method === m ? 'border-dnd-gold bg-dnd-gold/10 text-dnd-gold' : 'border-dnd-stone/30 text-dnd-parchment/60 hover:border-dnd-gold/40'
            }`}
          >
            {{ standard: 'Array Padrão', pointbuy: 'Compra de Pontos', roll: 'Rolar Dados' }[m]}
          </button>
        ))}
      </div>

      {/* Point Buy info */}
      {method === 'pointbuy' && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="font-cinzel text-dnd-gold/70">Pontos restantes:</span>
          <span className={`font-cinzel font-bold text-lg ${pointsLeft < 0 ? 'text-red-400' : 'text-dnd-gold'}`}>{pointsLeft}</span>
          <span className="font-merriweather text-dnd-parchment/40 text-xs">/ 27 (valores de 8 a 15)</span>
        </div>
      )}

      {/* Roll method */}
      {method === 'roll' && (
        <div className="mb-4 flex items-center gap-3">
          <button onClick={rollAll} className="btn-dnd-secondary flex items-center gap-2 text-sm px-4 py-2">
            <RefreshCw className="w-3.5 h-3.5" /> Rolar 4d6 (descarta menor)
          </button>
          {rolledScores.length > 0 && (
            <span className="font-merriweather text-dnd-parchment/40 text-xs">Total: {rolledScores.reduce((a, b) => a + b, 0)}</span>
          )}
        </div>
      )}

      {/* Attributes grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ABILITIES.map((ability, index) => {
          const score = scores[ability.key]
          return (
            <div key={ability.key} className="dnd-panel p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-cinzel text-sm text-dnd-parchment">{ability.label}</p>
                  <p className="font-merriweather text-xs text-dnd-parchment/40">{ability.desc}</p>
                </div>
                <span className="font-cinzel font-bold text-xs text-dnd-magic-purple/80 bg-dnd-magic-purple/10 px-2 py-0.5 rounded">
                  {ability.abbr}
                </span>
              </div>

              {method === 'standard' && (
                <select
                  value={score || ''}
                  onChange={e => applyStandard(ability.key, Number(e.target.value))}
                  className="input-dnd text-center font-cinzel font-bold text-dnd-gold text-lg"
                >
                  <option value="">—</option>
                  {STANDARD_ARRAY.map(v => (
                    <option
                      key={v}
                      value={v}
                      disabled={usedStandardScores.includes(v) && standardAssign[ability.key] !== v}
                    >
                      {v}
                    </option>
                  ))}
                </select>
              )}

              {method === 'pointbuy' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => score > 8 && setScore(ability.key, score - 1)}
                    className="w-8 h-8 rounded border border-dnd-stone/30 font-cinzel text-dnd-gold hover:border-dnd-gold/60 transition-colors"
                  >-</button>
                  <div className="flex-1 text-center">
                    <span className="font-cinzel font-bold text-2xl text-dnd-gold">{score}</span>
                    <span className="block font-cinzel text-xs text-dnd-parchment/40">{getMod(score)}</span>
                  </div>
                  <button
                    onClick={() => score < 15 && pointsLeft >= (POINT_COST[score + 1] - POINT_COST[score]) && setScore(ability.key, score + 1)}
                    className="w-8 h-8 rounded border border-dnd-stone/30 font-cinzel text-dnd-gold hover:border-dnd-gold/60 transition-colors"
                  >+</button>
                </div>
              )}

              {method === 'roll' && (
                <div className="flex items-center gap-2">
                  <div className="flex-1 text-center">
                    <span className="font-cinzel font-bold text-2xl text-dnd-gold">
                      {rolledScores[index] || '—'}
                    </span>
                    {rolledScores[index] && (
                      <span className="block font-cinzel text-xs text-dnd-parchment/40">{getMod(rolledScores[index])}</span>
                    )}
                  </div>
                  {rolledScores[index] && (
                    <button
                      onClick={() => rerollOne(index)}
                      className="w-8 h-8 rounded border border-dnd-stone/30 text-dnd-parchment/40 hover:border-dnd-gold/60 hover:text-dnd-gold transition-colors flex items-center justify-center"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
