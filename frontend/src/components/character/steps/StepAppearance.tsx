'use client'

import { useEffect, useRef, useMemo } from 'react'
import type { CharacterDraft } from '@/app/character/create/page'
import { CharacterPreview } from '@/components/character/CharacterPreview'
import {
  type Race, type CharClass, type HairStyle, type WeaponType,
  type HeadType, type BodyType, type FaceFeature,
  type CharacterAppearance,
  RACE_INFO, CLASS_INFO, HAIR_STYLES, WEAPONS,
  HEAD_TYPES, BODY_TYPES, FACE_FEATURES,
  SKIN_PRESETS, HAIR_PRESETS, EYE_PRESETS,
} from '@/lib/character'

interface Props {
  draft:  CharacterDraft
  update: (p: Partial<CharacterDraft>) => void
}

// ── sub-components ─────────────────────────────────────────────────────────────

function ColorRow({ label, value, presets, onChange }: {
  label: string; value: string; presets: string[]; onChange: (v: string) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 w-24 flex-shrink-0">{label}</span>
      <div className="flex items-center gap-1 flex-wrap">
        {presets.map(c => (
          <button key={c} onClick={() => onChange(c)}
            className="w-5 h-5 rounded border-2 transition-all flex-shrink-0"
            style={{ background: c, borderColor: value === c ? '#d4af37' : 'transparent' }} />
        ))}
        <input type="color" value={value} onChange={e => onChange(e.target.value)}
          className="w-5 h-5 rounded cursor-pointer border border-dnd-stone/30 bg-transparent flex-shrink-0" />
      </div>
    </div>
  )
}

function ChipRow<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 w-24 flex-shrink-0 pt-0.5">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map(o => (
          <button key={o.id} onClick={() => onChange(o.id)}
            className={`px-2.5 py-0.5 rounded border font-cinzel text-[9px] transition-all ${
              value === o.id
                ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                : 'border-dnd-stone/22 text-dnd-parchment/40 hover:border-dnd-gold/30'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function IconGrid<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { id: T; label: string; desc: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div>
      <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1.5">{label}</p>
      <div className="grid grid-cols-4 gap-1.5">
        {options.map(o => (
          <button key={o.id} onClick={() => onChange(o.id)}
            title={o.desc}
            className={`py-2 px-1 rounded border font-cinzel text-[8px] transition-all text-center leading-tight ${
              value === o.id
                ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                : 'border-dnd-stone/22 text-dnd-parchment/40 hover:border-dnd-gold/30 hover:text-dnd-parchment/70'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── StepAppearance ─────────────────────────────────────────────────────────────

export function StepAppearance({ draft, update }: Props) {
  const initialized = useRef(false)

  // initialize appearance from race/class defaults on first mount
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    const ri = RACE_INFO[draft.race as Race]
    const ci = CLASS_INFO[draft.class as CharClass]
    if (!ri || !ci) return
    update({
      skinColor:      draft.skinColor      || ri.defaultSkin,
      primaryColor:   draft.primaryColor   || ci.primaryColor,
      secondaryColor: draft.secondaryColor || ci.secondaryColor,
      headType:       draft.headType       || ri.defaultHead,
      bodyType:       draft.bodyType       || ri.defaultBody,
      faceFeature:    draft.faceFeature    || ri.defaultFace,
      eyeColor:       draft.eyeColor       || (draft.race === 'orc' ? '#c83030' : draft.race === 'tiefling' ? '#cc44cc' : '#3a5a8a'),
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ri  = RACE_INFO[draft.race as Race]
  const ci  = CLASS_INFO[draft.class as CharClass]

  const preview = useMemo<CharacterAppearance>(() => ({
    race:           (draft.race as Race)       || 'human',
    charClass:      (draft.class as CharClass) || 'warrior',
    name:           draft.name,
    skinColor:      draft.skinColor      || ri?.defaultSkin    || '#d4a070',
    hairStyle:      (draft.hairStyle as HairStyle) || 'short',
    hairColor:      draft.hairColor      || '#4a2a0a',
    eyeColor:       draft.eyeColor       || '#3a5a8a',
    primaryColor:   draft.primaryColor   || ci?.primaryColor   || '#5a6a7a',
    secondaryColor: draft.secondaryColor || ci?.secondaryColor || '#3a4a5a',
    headType:       (draft.headType as HeadType)       || 'round',
    bodyType:       (draft.bodyType as BodyType)       || 'average',
    faceFeature:    (draft.faceFeature as FaceFeature) || 'clean',
    weapon:         (ci?.weapon as WeaponType) || 'sword',
    hp: 10, maxHp: 10,
  }), [draft, ri, ci])

  return (
    <div className="flex gap-6 min-h-[520px]">

      {/* ── Controls ────────────────────────────────────────────────── */}
      <div className="flex-1 space-y-5 min-w-0">

        <div>
          <h2 className="font-cinzel-decorative text-dnd-gold text-lg mb-1">Aparência</h2>
          <p className="text-dnd-parchment/50 text-xs font-merriweather">
            Personalize a aparência do seu {ri?.label ?? 'personagem'} {ci?.label ? `· ${ci.label}` : ''}
          </p>
        </div>

        {/* Name */}
        <div>
          <label className="block font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-1.5">
            Nome do Personagem
          </label>
          <input
            value={draft.name}
            onChange={e => update({ name: e.target.value })}
            placeholder={`${ri?.label ?? 'Personagem'} sem nome...`}
            className="w-full bg-black/30 border border-dnd-stone/25 rounded px-3 py-2 font-merriweather text-sm text-dnd-parchment/85 placeholder-dnd-parchment/20 focus:border-dnd-gold/45 focus:outline-none"
          />
          {!draft.name.trim() && (
            <p className="text-dnd-parchment/30 text-[9px] font-cinzel mt-1">Nome é obrigatório para avançar</p>
          )}
        </div>

        {/* Physical build */}
        <div className="space-y-3">
          <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50">Constituição Física</p>
          <IconGrid
            label="Tipo de Cabeça"
            value={(draft.headType as HeadType) || 'round'}
            options={HEAD_TYPES}
            onChange={v => update({ headType: v })}
          />
          <IconGrid
            label="Tipo de Corpo"
            value={(draft.bodyType as BodyType) || 'average'}
            options={BODY_TYPES}
            onChange={v => update({ bodyType: v })}
          />
          <IconGrid
            label="Traço Facial"
            value={(draft.faceFeature as FaceFeature) || 'clean'}
            options={FACE_FEATURES}
            onChange={v => update({ faceFeature: v })}
          />
        </div>

        {/* Hair */}
        <div className="space-y-2.5">
          <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50">Cabelo</p>
          <ChipRow
            label="Estilo"
            value={(draft.hairStyle as HairStyle) || 'short'}
            options={HAIR_STYLES}
            onChange={v => update({ hairStyle: v })}
          />
          <ColorRow
            label="Cor"
            value={draft.hairColor || '#4a2a0a'}
            presets={HAIR_PRESETS}
            onChange={v => update({ hairColor: v })}
          />
        </div>

        {/* Colors */}
        <div className="space-y-2.5">
          <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50">Cores</p>
          <ColorRow
            label="Pele"
            value={draft.skinColor || ri?.defaultSkin || '#d4a070'}
            presets={SKIN_PRESETS}
            onChange={v => update({ skinColor: v })}
          />
          <ColorRow
            label="Olhos"
            value={draft.eyeColor || '#3a5a8a'}
            presets={EYE_PRESETS}
            onChange={v => update({ eyeColor: v })}
          />
        </div>

        {/* Equipment colors */}
        <div className="space-y-2.5">
          <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50">Traje Inicial — {ci?.label}</p>
          <ColorRow
            label="Armadura"
            value={draft.primaryColor || ci?.primaryColor || '#5a6a7a'}
            presets={['#6a7a8a','#2a1050','#2a2018','#d8c880','#3a5a2a','#b8a050','#5a3018','#8a3a6a']}
            onChange={v => update({ primaryColor: v })}
          />
          <ColorRow
            label="Detalhes"
            value={draft.secondaryColor || ci?.secondaryColor || '#3a4a5a'}
            presets={['#c0c8d0','#8844cc','#5a4030','#a08020','#1a3010','#7a6018','#3a1808','#4a1a3a']}
            onChange={v => update({ secondaryColor: v })}
          />
          <ChipRow
            label="Arma"
            value={(draft.weapon as WeaponType) || ci?.weapon || 'sword'}
            options={WEAPONS.map(w => ({ id: w.id, label: `${w.icon} ${w.label}` }))}
            onChange={v => update({ weapon: v })}
          />
        </div>

      </div>

      {/* ── 3D Preview ──────────────────────────────────────────────── */}
      <div className="w-64 flex-shrink-0 flex flex-col gap-2">
        <div className="rounded-lg overflow-hidden border border-dnd-gold/15 bg-black/20 h-72 relative">
          <CharacterPreview appearance={preview} className="w-full h-full" />
          {/* glow ring */}
          <div className="absolute inset-0 pointer-events-none rounded-lg"
            style={{ boxShadow: 'inset 0 0 24px rgba(212,175,55,0.08)' }} />
        </div>

        {/* info card */}
        <div className="dnd-panel px-3 py-2.5 space-y-1.5">
          <p className="font-cinzel text-xs text-dnd-gold truncate">{draft.name || '(sem nome)'}</p>
          <div className="flex gap-2 flex-wrap">
            {ri && (
              <span className="font-cinzel text-[9px] text-dnd-parchment/50 flex items-center gap-1">
                <span>{ri.icon}</span> {ri.label}
              </span>
            )}
            {ci && (
              <span className="font-cinzel text-[9px] text-dnd-parchment/50 flex items-center gap-1">
                <span>{ci.icon}</span> {ci.label}
              </span>
            )}
          </div>
          {ci && (
            <div className="flex items-center gap-1.5">
              <span className="font-cinzel text-[9px] text-red-400">❤ {ci.hp} PV</span>
              <span className="font-cinzel text-[9px] text-dnd-parchment/30">·</span>
              <span className="font-cinzel text-[9px] text-dnd-parchment/40">Dado: {ci.hitDie}</span>
            </div>
          )}
          {ri && (
            <p className="font-merriweather text-[8px] text-dnd-parchment/30 leading-relaxed line-clamp-3">
              {ri.description}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
