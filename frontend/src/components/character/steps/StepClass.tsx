'use client'

import { useState } from 'react'
import type { CharacterDraft } from '@/app/character/create/page'

const CLASSES = [
  { id: 'barbarian', name: 'Bárbaro', emoji: '⚔️', hitDie: 'd12', primaryAttr: 'Força', role: 'Dano/Tanque', desc: 'Guerreiro feroz que canaliza fúria primordial. Resistente e devastador no corpo a corpo.', color: 'red' },
  { id: 'bard', name: 'Bardo', emoji: '🎵', hitDie: 'd8', primaryAttr: 'Carisma', role: 'Suporte/Mágico', desc: 'Artista mágico que inspira aliados e confunde inimigos com música e magia.', color: 'yellow' },
  { id: 'cleric', name: 'Clérigo', emoji: '✝️', hitDie: 'd8', primaryAttr: 'Sabedoria', role: 'Suporte/Cura', desc: 'Servo divino que canaliza o poder dos deuses para curar aliados e destruir inimigos.', color: 'white' },
  { id: 'druid', name: 'Druida', emoji: '🌿', hitDie: 'd8', primaryAttr: 'Sabedoria', role: 'Mágico/Versátil', desc: 'Guardião da natureza que se transforma em animais e controla os elementos.', color: 'green' },
  { id: 'fighter', name: 'Guerreiro', emoji: '🛡️', hitDie: 'd10', primaryAttr: 'Força/Destreza', role: 'Dano/Tanque', desc: 'Mestre em armas e armaduras. Domina todas as formas de combate com precisão.', color: 'gray' },
  { id: 'monk', name: 'Monge', emoji: '👊', hitDie: 'd8', primaryAttr: 'Destreza/Sabedoria', role: 'Dano/Mobilidade', desc: 'Artista marcial que canaliza ki para executar feitos sobre-humanos.', color: 'blue' },
  { id: 'paladin', name: 'Paladino', emoji: '⚡', hitDie: 'd10', primaryAttr: 'Força/Carisma', role: 'Tanque/Suporte', desc: 'Guerreiro sagrado juramentado. Une combate poderoso com cura e proteção divina.', color: 'gold' },
  { id: 'ranger', name: 'Patrulheiro', emoji: '🏹', hitDie: 'd10', primaryAttr: 'Destreza/Sabedoria', role: 'Dano/Explorador', desc: 'Rastreador selvagem especializado em combate a distância e terrenos hostis.', color: 'green' },
  { id: 'rogue', name: 'Ladino', emoji: '🗡️', hitDie: 'd8', primaryAttr: 'Destreza', role: 'Dano/Furtivo', desc: 'Especialista furtivo que elimina inimigos com ataques precisos e trapaças.', color: 'purple' },
  { id: 'sorcerer', name: 'Feiticeiro', emoji: '🔥', hitDie: 'd6', primaryAttr: 'Carisma', role: 'Mágico (Dano)', desc: 'Mago com poderes mágicos inatos. Usa metamagias para moldar e amplificar seus feitiços.', color: 'orange' },
  { id: 'warlock', name: 'Bruxo', emoji: '🌙', hitDie: 'd8', primaryAttr: 'Carisma', role: 'Mágico/Versátil', desc: 'Faz um pacto com ser sobrenatural para ganhar poderes místicos únicos.', color: 'purple' },
  { id: 'wizard', name: 'Mago', emoji: '📖', hitDie: 'd6', primaryAttr: 'Inteligência', role: 'Mágico (Versátil)', desc: 'Estudioso da magia arcana. O maior arsenal de magias de todas as classes.', color: 'blue' },
]

const COLOR_MAP: Record<string, string> = {
  red: 'border-red-700/40 hover:border-red-500/60', yellow: 'border-yellow-700/40 hover:border-yellow-500/60',
  white: 'border-slate-500/40 hover:border-slate-300/60', green: 'border-green-800/40 hover:border-green-600/60',
  gray: 'border-slate-600/40 hover:border-slate-400/60', blue: 'border-blue-800/40 hover:border-blue-600/60',
  gold: 'border-dnd-gold/40 hover:border-dnd-gold/70', orange: 'border-orange-700/40 hover:border-orange-500/60',
  purple: 'border-purple-800/40 hover:border-purple-600/60',
}

interface Props { draft: CharacterDraft; update: (p: Partial<CharacterDraft>) => void }

export function StepClass({ draft, update }: Props) {
  const [selected, setSelected] = useState(draft.class)

  function choose(id: string) {
    setSelected(id)
    update({ class: id })
  }

  const active = CLASSES.find(c => c.id === selected)

  return (
    <div>
      <div className="mb-6">
        <h2 className="dnd-title text-2xl mb-1">Escolha sua Classe</h2>
        <p className="font-merriweather text-dnd-parchment/60 text-sm">
          Sua classe define suas habilidades, estilo de combate e papel no grupo.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        {CLASSES.map(cls => (
          <button
            key={cls.id}
            onClick={() => choose(cls.id)}
            className={`p-4 rounded border-2 text-center transition-all duration-200 hover:scale-[1.03] ${
              selected === cls.id
                ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                : `bg-dnd-shadow/20 ${COLOR_MAP[cls.color] || 'border-dnd-stone/30'}`
            }`}
          >
            <span className="text-3xl block mb-2">{cls.emoji}</span>
            <p className={`font-cinzel font-semibold text-sm mb-1 ${selected === cls.id ? 'text-dnd-gold' : 'text-dnd-parchment'}`}>
              {cls.name}
            </p>
            <p className="font-merriweather text-xs text-dnd-parchment/40">{cls.hitDie}</p>
            <p className="font-cinzel text-[10px] text-dnd-parchment/30 mt-1">{cls.role}</p>
          </button>
        ))}
      </div>

      {active && (
        <div className="dnd-panel p-5 border-dnd-gold/30">
          <div className="flex items-start gap-4">
            <span className="text-5xl">{active.emoji}</span>
            <div className="flex-1">
              <h3 className="font-cinzel-decorative font-bold text-xl text-dnd-gold mb-1">{active.name}</h3>
              <p className="font-merriweather text-sm text-dnd-parchment/70 leading-relaxed mb-3">{active.desc}</p>
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="px-3 py-1 rounded-full bg-dnd-gold/10 border border-dnd-gold/20 font-cinzel text-dnd-gold">
                  Dado de Vida: {active.hitDie}
                </span>
                <span className="px-3 py-1 rounded-full bg-dnd-gold/10 border border-dnd-gold/20 font-cinzel text-dnd-gold">
                  Atributo: {active.primaryAttr}
                </span>
                <span className="px-3 py-1 rounded-full bg-dnd-gold/10 border border-dnd-gold/20 font-cinzel text-dnd-gold">
                  Papel: {active.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
