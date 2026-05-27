'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, Eye, EyeOff } from 'lucide-react'

type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100'

interface RollResult {
  id: string
  formula: string
  dice: number[]
  modifier: number
  total: number
  label?: string
  isPrivate: boolean
  timestamp: Date
  isCrit?: boolean
  isFumble?: boolean
}

const DIE_FACES: Record<DieType, string> = {
  d4: '▲', d6: '⬡', d8: '◆', d10: '⬟', d12: '⬠', d20: '⬡', d100: '⊗',
}

const DIE_COLORS: Record<DieType, string> = {
  d4: 'from-red-700 to-red-900',
  d6: 'from-orange-600 to-orange-900',
  d8: 'from-yellow-600 to-yellow-900',
  d10: 'from-green-700 to-green-900',
  d12: 'from-blue-700 to-blue-900',
  d20: 'from-dnd-magic-purple to-purple-900',
  d100: 'from-dnd-stone to-dnd-shadow',
}

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1
}

function parseFormula(formula: string): { count: number; sides: number; modifier: number } {
  const match = formula.match(/^(\d+)?d(\d+)([+-]\d+)?$/i)
  if (!match) return { count: 1, sides: 20, modifier: 0 }
  return {
    count: parseInt(match[1] || '1'),
    sides: parseInt(match[2]),
    modifier: parseInt(match[3] || '0'),
  }
}

export function DiceRoller({ onRoll }: { onRoll?: (result: RollResult) => void }) {
  const [selectedDie, setSelectedDie] = useState<DieType>('d20')
  const [count, setCount] = useState(1)
  const [modifier, setModifier] = useState(0)
  const [label, setLabel] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [isRolling, setIsRolling] = useState(false)
  const [lastResult, setLastResult] = useState<RollResult | null>(null)
  const [history, setHistory] = useState<RollResult[]>([])

  const DICE: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100']

  async function handleRoll() {
    setIsRolling(true)
    await new Promise(r => setTimeout(r, 600))

    const sides = parseInt(selectedDie.replace('d', ''))
    const rolls = Array.from({ length: count }, () => rollDie(sides))
    const total = rolls.reduce((s, r) => s + r, 0) + modifier
    const isCrit = selectedDie === 'd20' && rolls[0] === 20
    const isFumble = selectedDie === 'd20' && rolls[0] === 1

    const result: RollResult = {
      id: crypto.randomUUID(),
      formula: `${count}${selectedDie}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`,
      dice: rolls,
      modifier,
      total,
      label: label || undefined,
      isPrivate,
      timestamp: new Date(),
      isCrit,
      isFumble,
    }

    setLastResult(result)
    setHistory(prev => [result, ...prev].slice(0, 20))
    onRoll?.(result)
    setIsRolling(false)
  }

  function quickRoll(die: DieType) {
    setSelectedDie(die)
    setTimeout(() => handleRoll(), 10)
  }

  return (
    <div className="dnd-panel flex flex-col h-full">
      <div className="p-4 border-b border-dnd-gold/20">
        <h3 className="font-cinzel font-bold text-dnd-gold">Rolagem de Dados</h3>
      </div>

      <div className="p-4 space-y-4 border-b border-dnd-gold/20">
        {/* Die selection */}
        <div className="grid grid-cols-4 gap-2">
          {DICE.map(die => (
            <button
              key={die}
              onClick={() => setSelectedDie(die)}
              className={`dice-face h-12 text-sm transition-all duration-150 ${
                selectedDie === die
                  ? `bg-gradient-to-br ${DIE_COLORS[die]} border-dnd-gold shadow-dnd scale-105`
                  : ''
              }`}
            >
              {die}
            </button>
          ))}
        </div>

        {/* Count & Modifier */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-cinzel text-[10px] text-dnd-gold/50 uppercase tracking-widest mb-1">Qtd.</label>
            <div className="flex items-center gap-1">
              <button onClick={() => setCount(c => Math.max(1, c - 1))}
                className="w-7 h-7 rounded border border-dnd-stone/30 text-dnd-gold font-cinzel hover:border-dnd-gold/50 transition-colors">-</button>
              <span className="flex-1 text-center font-cinzel font-bold text-dnd-gold">{count}</span>
              <button onClick={() => setCount(c => Math.min(20, c + 1))}
                className="w-7 h-7 rounded border border-dnd-stone/30 text-dnd-gold font-cinzel hover:border-dnd-gold/50 transition-colors">+</button>
            </div>
          </div>
          <div>
            <label className="block font-cinzel text-[10px] text-dnd-gold/50 uppercase tracking-widest mb-1">Modificador</label>
            <div className="flex items-center gap-1">
              <button onClick={() => setModifier(m => m - 1)}
                className="w-7 h-7 rounded border border-dnd-stone/30 text-dnd-gold font-cinzel hover:border-dnd-gold/50 transition-colors">-</button>
              <span className="flex-1 text-center font-cinzel font-bold text-dnd-gold">
                {modifier >= 0 ? `+${modifier}` : modifier}
              </span>
              <button onClick={() => setModifier(m => m + 1)}
                className="w-7 h-7 rounded border border-dnd-stone/30 text-dnd-gold font-cinzel hover:border-dnd-gold/50 transition-colors">+</button>
            </div>
          </div>
        </div>

        {/* Label & Privacy */}
        <div className="flex gap-2">
          <input
            type="text"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Rótulo (ex: Ataque)"
            className="input-dnd text-sm flex-1"
          />
          <button
            onClick={() => setIsPrivate(!isPrivate)}
            title={isPrivate ? 'Rolagem secreta' : 'Rolagem pública'}
            className={`px-3 rounded border transition-colors ${isPrivate ? 'border-dnd-magic-purple/50 bg-dnd-magic-purple/10 text-dnd-magic-purple' : 'border-dnd-stone/30 text-dnd-stone-light'}`}
          >
            {isPrivate ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Roll button */}
        <button
          onClick={handleRoll}
          disabled={isRolling}
          className="btn-dnd-primary w-full flex items-center justify-center gap-2"
        >
          <motion.span
            animate={isRolling ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            🎲
          </motion.span>
          {isRolling ? 'Rolando...' : `Rolar ${count}${selectedDie}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`}
        </button>
      </div>

      {/* Last result */}
      <AnimatePresence>
        {lastResult && (
          <motion.div
            key={lastResult.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mx-4 mt-4 p-4 rounded border text-center ${
              lastResult.isCrit ? 'border-dnd-gold bg-dnd-gold/10 glow-gold'
              : lastResult.isFumble ? 'border-red-700 bg-red-900/10 glow-red'
              : 'border-dnd-magic-purple/40 bg-dnd-magic-purple/5'
            }`}
          >
            {lastResult.label && (
              <p className="font-cinzel text-xs text-dnd-gold/60 uppercase tracking-widest mb-1">{lastResult.label}</p>
            )}
            <p className={`font-cinzel-decorative font-bold text-5xl mb-1 ${
              lastResult.isCrit ? 'text-dnd-gold text-shadow-gold'
              : lastResult.isFumble ? 'text-red-400'
              : 'text-dnd-parchment'
            }`}>
              {lastResult.total}
            </p>
            <p className="font-merriweather text-xs text-dnd-parchment/50">
              [{lastResult.dice.join(', ')}]{lastResult.modifier !== 0 && ` ${lastResult.modifier > 0 ? '+' : ''}${lastResult.modifier}`}
            </p>
            {lastResult.isCrit && <p className="font-cinzel text-dnd-gold mt-1 text-sm animate-glow-pulse">✦ ACERTO CRÍTICO ✦</p>}
            {lastResult.isFumble && <p className="font-cinzel text-red-400 mt-1 text-sm">✖ FALHA CRÍTICA</p>}
            {lastResult.isPrivate && <p className="font-cinzel text-dnd-magic-purple/60 mt-1 text-[10px]">🔒 Rolagem Secreta</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick dice buttons */}
      <div className="p-4 border-t border-dnd-gold/10 mt-auto">
        <p className="font-cinzel text-[10px] text-dnd-gold/40 uppercase tracking-widest mb-2">Rolagem Rápida</p>
        <div className="flex gap-1 flex-wrap">
          {DICE.map(die => (
            <button
              key={die}
              onClick={() => quickRoll(die)}
              className="px-2 py-1 rounded font-cinzel text-[10px] border border-dnd-stone/20 text-dnd-parchment/50 hover:border-dnd-gold/40 hover:text-dnd-gold transition-all"
            >
              {die}
            </button>
          ))}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="border-t border-dnd-gold/10 overflow-y-auto max-h-40">
          {history.map((r) => (
            <div key={r.id} className="flex items-center gap-2 px-4 py-1.5 border-b border-dnd-stone/10">
              <span className="font-cinzel text-xs text-dnd-gold/50 w-16">{r.formula}</span>
              <span className={`font-cinzel font-bold text-sm flex-1 ${r.isCrit ? 'text-dnd-gold' : r.isFumble ? 'text-red-400' : 'text-dnd-parchment'}`}>
                = {r.total}
              </span>
              {r.label && <span className="font-merriweather text-[10px] text-dnd-parchment/30">{r.label}</span>}
              {r.isPrivate && <span className="text-dnd-magic-purple/50 text-xs">🔒</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
