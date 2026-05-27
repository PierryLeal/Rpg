'use client'

import { useState } from 'react'
import type { CharacterDraft } from '@/app/character/create/page'

const RACES = [
  { id: 'human', name: 'Humano', emoji: '👤', desc: 'Versátil e ambicioso. +1 em todos os atributos.', abilityBonus: 'Todos +1', speed: 30, size: 'Médio', traits: ['Versatilidade'] },
  { id: 'elf', name: 'Elfo', emoji: '🧝', desc: 'Gracioso e mágico. +2 Destreza. Vive milênios.', abilityBonus: 'DES +2', speed: 30, size: 'Médio', traits: ['Visão no Escuro', 'Sentidos Aguçados', 'Ancestral Feérico', 'Transe'] },
  { id: 'dwarf', name: 'Anão', emoji: '⛏️', desc: 'Robusto e resistente. +2 Constituição.', abilityBonus: 'CON +2', speed: 25, size: 'Médio', traits: ['Visão no Escuro', 'Resistência Anã', 'Fortitude Anã'] },
  { id: 'halfling', name: 'Halfling', emoji: '🍀', desc: 'Pequeno e afortunado. +2 Destreza.', abilityBonus: 'DES +2', speed: 25, size: 'Pequeno', traits: ['Sortudo', 'Bravo', 'Agilidade Halfling'] },
  { id: 'dragonborn', name: 'Draconato', emoji: '🐉', desc: 'Sangue dracônico. +2 Força, +1 Carisma.', abilityBonus: 'FOR +2, CAR +1', speed: 30, size: 'Médio', traits: ['Ancestral Dracônico', 'Sopro Dracônico'] },
  { id: 'gnome', name: 'Gnomo', emoji: '🔮', desc: 'Curioso e inventivo. +2 Inteligência.', abilityBonus: 'INT +2', speed: 25, size: 'Pequeno', traits: ['Visão no Escuro', 'Esperteza Gnômica'] },
  { id: 'half-elf', name: 'Meio-Elfo', emoji: '✨', desc: 'O melhor de dois mundos. +2 Carisma, +1 em dois outros.', abilityBonus: 'CAR +2, Dois +1', speed: 30, size: 'Médio', traits: ['Visão no Escuro', 'Ancestral Feérico', 'Versatilidade de Perícias'] },
  { id: 'half-orc', name: 'Meio-Orc', emoji: '💪', desc: 'Força impressionante. +2 Força, +1 Constituição.', abilityBonus: 'FOR +2, CON +1', speed: 30, size: 'Médio', traits: ['Visão no Escuro', 'Ameaçador', 'Resistência Implacável'] },
  { id: 'tiefling', name: 'Tiefling', emoji: '😈', desc: 'Legado infernal. +1 Inteligência, +2 Carisma.', abilityBonus: 'INT +1, CAR +2', speed: 30, size: 'Médio', traits: ['Visão no Escuro', 'Resistência Infernal', 'Ancestral Infernal'] },
]

interface Props { draft: CharacterDraft; update: (p: Partial<CharacterDraft>) => void }

export function StepRace({ draft, update }: Props) {
  const [selected, setSelected] = useState(draft.race)

  function choose(id: string) {
    setSelected(id)
    update({ race: id })
  }

  const active = RACES.find(r => r.id === selected)

  return (
    <div>
      <div className="mb-6">
        <h2 className="dnd-title text-2xl mb-1">Escolha sua Raça</h2>
        <p className="font-merriweather text-dnd-parchment/60 text-sm">
          Sua raça define traços inatos, bônus de atributos e habilidades raciais.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {RACES.map(race => (
          <button
            key={race.id}
            onClick={() => choose(race.id)}
            className={`p-4 rounded border-2 text-left transition-all duration-200 group hover:scale-[1.02] ${
              selected === race.id
                ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                : 'border-dnd-stone/30 hover:border-dnd-gold/40 bg-dnd-shadow/20'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{race.emoji}</span>
              <span className={`font-cinzel font-semibold text-sm ${selected === race.id ? 'text-dnd-gold' : 'text-dnd-parchment'}`}>
                {race.name}
              </span>
            </div>
            <p className="font-merriweather text-xs text-dnd-parchment/50 leading-relaxed">{race.desc}</p>
            <p className="mt-2 font-cinzel text-xs text-dnd-gold/60">{race.abilityBonus}</p>
          </button>
        ))}
      </div>

      {/* Detail panel */}
      {active && (
        <div className="dnd-panel p-5 border-dnd-gold/30">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{active.emoji}</span>
            <div>
              <h3 className="font-cinzel-decorative font-bold text-xl text-dnd-gold">{active.name}</h3>
              <p className="font-merriweather text-sm text-dnd-parchment/60">
                Velocidade: {active.speed} pés • Tamanho: {active.size}
              </p>
            </div>
          </div>
          <div className="dnd-divider my-3">
            <span className="font-cinzel text-dnd-gold/40 text-xs uppercase tracking-widest">Traços Raciais</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {active.traits.map(t => (
              <span key={t} className="px-3 py-1 rounded-full bg-dnd-gold/10 border border-dnd-gold/20 font-cinzel text-xs text-dnd-gold">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
