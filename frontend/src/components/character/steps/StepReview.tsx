'use client'

import type { CharacterDraft } from '@/app/character/create/page'

const ABILITY_LABELS: Record<string, string> = {
  strength: 'Força', dexterity: 'Destreza', constitution: 'Constituição',
  intelligence: 'Inteligência', wisdom: 'Sabedoria', charisma: 'Carisma',
}

const ABILITY_ABBR: Record<string, string> = {
  strength: 'FOR', dexterity: 'DES', constitution: 'CON',
  intelligence: 'INT', wisdom: 'SAB', charisma: 'CAR',
}

function getMod(score: number) {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

const CLASS_HIT_DIE: Record<string, number> = {
  barbarian: 12, fighter: 10, paladin: 10, ranger: 10,
  bard: 8, cleric: 8, druid: 8, monk: 8, rogue: 8, warlock: 8,
  sorcerer: 6, wizard: 6,
}

const CLASS_NAMES: Record<string, string> = {
  barbarian: 'Bárbaro', bard: 'Bardo', cleric: 'Clérigo', druid: 'Druida',
  fighter: 'Guerreiro', monk: 'Monge', paladin: 'Paladino', ranger: 'Patrulheiro',
  rogue: 'Ladino', sorcerer: 'Feiticeiro', warlock: 'Bruxo', wizard: 'Mago',
}

const RACE_NAMES: Record<string, string> = {
  human: 'Humano', elf: 'Elfo', dwarf: 'Anão', halfling: 'Halfling',
  dragonborn: 'Draconato', gnome: 'Gnomo', 'half-elf': 'Meio-Elfo',
  'half-orc': 'Meio-Orc', tiefling: 'Tiefling',
}

interface Props { draft: CharacterDraft }

export function StepReview({ draft }: Props) {
  const hd = CLASS_HIT_DIE[draft.class] || 8
  const conMod = Math.floor((draft.constitution - 10) / 2)
  const maxHp = hd + conMod
  const ac = 10 + Math.floor((draft.dexterity - 10) / 2)

  const abilities = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'] as const

  return (
    <div>
      <div className="mb-6">
        <h2 className="dnd-title text-2xl mb-1">Revisão do Personagem</h2>
        <p className="font-merriweather text-dnd-parchment/60 text-sm">
          Confirme os dados antes de criar seu personagem.
        </p>
      </div>

      {/* Identity */}
      <div className="dnd-panel p-6 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full border-2 border-dnd-gold/40 bg-dnd-stone/40 flex items-center justify-center">
            <span className="font-cinzel-decorative font-bold text-2xl text-dnd-gold">
              {draft.name ? draft.name[0].toUpperCase() : '?'}
            </span>
          </div>
          <div>
            <h3 className="font-cinzel-decorative font-bold text-2xl text-dnd-gold">
              {draft.name || <span className="text-red-400 text-base">⚠ Nome não preenchido!</span>}
            </h3>
            <p className="font-merriweather text-dnd-parchment/60 text-sm">
              {RACE_NAMES[draft.race] || draft.race} • {CLASS_NAMES[draft.class] || draft.class} • Nível 1
            </p>
            {draft.alignment && (
              <p className="font-merriweather text-dnd-parchment/40 text-xs mt-0.5">
                Alinhamento: {draft.alignment} • Antecedente: {draft.background}
              </p>
            )}
          </div>
        </div>

        {/* Combat Stats */}
        <div className="flex gap-4 flex-wrap">
          <StatChip label="PV Máx" value={maxHp} />
          <StatChip label="CA" value={ac} />
          <StatChip label="Dado de Vida" value={`d${hd}`} />
          <StatChip label="Velocidade" value="30 pés" />
          <StatChip label="Bônus Prof." value="+2" />
        </div>
      </div>

      {/* Ability Scores */}
      <div className="dnd-panel p-5 mb-4">
        <h4 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Atributos</h4>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {abilities.map(ability => {
            const score = draft[ability]
            return (
              <div key={ability} className="text-center">
                <p className="font-cinzel text-[10px] text-dnd-parchment/40 uppercase tracking-wider">{ABILITY_ABBR[ability]}</p>
                <p className="font-cinzel font-bold text-xl text-dnd-parchment">{score}</p>
                <p className="font-cinzel text-sm text-dnd-gold">{getMod(score)}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Biography preview */}
      {(draft.personalityTraits || draft.backstory) && (
        <div className="dnd-panel p-5">
          <h4 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-3">Resumo Biográfico</h4>
          {draft.personalityTraits && (
            <p className="font-merriweather text-sm text-dnd-parchment/70 mb-2">
              <span className="text-dnd-gold/50">Personalidade: </span>{draft.personalityTraits}
            </p>
          )}
          {draft.backstory && (
            <p className="font-merriweather text-sm text-dnd-parchment/70 line-clamp-3">
              <span className="text-dnd-gold/50">História: </span>{draft.backstory}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function StatChip({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center px-4 py-2 rounded border border-dnd-gold/20 bg-dnd-shadow/40">
      <span className="font-cinzel text-[10px] text-dnd-gold/50 uppercase tracking-widest">{label}</span>
      <span className="font-cinzel font-bold text-lg text-dnd-gold">{value}</span>
    </div>
  )
}
