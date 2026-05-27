'use client'

import { useState, useCallback } from 'react'
import { X, User, Check } from 'lucide-react'
import {
  type CharacterAppearance, type Race, type CharClass, type HairStyle, type WeaponType,
  type HeadType, type BodyType, type FaceFeature,
  RACE_INFO, CLASS_INFO, HAIR_STYLES, WEAPONS, SKIN_PRESETS, HAIR_PRESETS, EYE_PRESETS,
  HEAD_TYPES, BODY_TYPES, FACE_FEATURES,
  defaultAppearance,
} from '@/lib/character'
import { CharacterPreview } from '@/components/character/CharacterPreview'

// ── Props ──────────────────────────────────────────────────────────────────────

interface Props {
  initial?:  CharacterAppearance
  onSave:    (a: CharacterAppearance) => void
  onClose:   () => void
}

// ── ColorSwatch ────────────────────────────────────────────────────────────────

function ColorSwatch({ label, value, presets, onChange }: {
  label: string; value: string; presets: string[]; onChange: (v: string) => void
}) {
  return (
    <div>
      <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1">{label}</p>
      <div className="flex items-center gap-1.5 flex-wrap">
        {presets.map(c => (
          <button key={c} onClick={() => onChange(c)}
            className="w-5 h-5 rounded border-2 transition-all"
            style={{ background: c, borderColor: value === c ? '#d4af37' : 'transparent' }} />
        ))}
        <input type="color" value={value} onChange={e => onChange(e.target.value)}
          className="w-5 h-5 rounded cursor-pointer border border-dnd-stone/30 bg-transparent" />
      </div>
    </div>
  )
}

// ── Option grid ────────────────────────────────────────────────────────────────

function OptionGrid<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { id: T; label: string; desc: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div>
      <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1.5">{label}</p>
      <div className="grid grid-cols-4 gap-1">
        {options.map(o => (
          <button key={o.id} onClick={() => onChange(o.id)}
            title={o.desc}
            className={`py-1.5 px-1 rounded border font-cinzel text-[8px] transition-all text-center leading-tight ${
              value === o.id
                ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                : 'border-dnd-stone/22 text-dnd-parchment/45 hover:border-dnd-gold/30 hover:text-dnd-parchment/70'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Modal ──────────────────────────────────────────────────────────────────────

export function CharacterCreatorModal({ initial, onSave, onClose }: Props) {
  const [app, setApp] = useState<CharacterAppearance>(
    initial ?? defaultAppearance('human', 'warrior')
  )

  const set = useCallback(<K extends keyof CharacterAppearance>(k: K, v: CharacterAppearance[K]) => {
    setApp(prev => ({ ...prev, [k]: v }))
  }, [])

  const setRace = (race: Race) => {
    const ri = RACE_INFO[race]
    setApp(prev => ({
      ...prev, race,
      skinColor:   ri.defaultSkin,
      headType:    ri.defaultHead,
      bodyType:    ri.defaultBody,
      faceFeature: ri.defaultFace,
    }))
  }

  const setClass = (charClass: CharClass) => {
    const ci = CLASS_INFO[charClass]
    setApp(prev => ({
      ...prev, charClass,
      primaryColor: ci.primaryColor, secondaryColor: ci.secondaryColor,
      weapon: ci.weapon, hp: ci.hp, maxHp: ci.hp,
    }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="dnd-panel w-[860px] max-h-[96vh] flex flex-col overflow-hidden shadow-2xl">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-dnd-gold/20 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-dnd-gold" />
            <span className="font-cinzel text-sm text-dnd-gold">
              {initial ? 'Editar Personagem' : 'Criar Personagem'}
            </span>
          </div>
          <button onClick={onClose} className="text-dnd-parchment/35 hover:text-dnd-parchment/80 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────────────── */}
        <div className="flex flex-1 overflow-hidden">

          {/* Left: controls */}
          <div className="w-[500px] flex-shrink-0 overflow-y-auto px-5 py-4 space-y-5 border-r border-dnd-gold/15">

            {/* Name + HP */}
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1">Nome</label>
                <input
                  value={app.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Nome do personagem..."
                  className="w-full bg-black/30 border border-dnd-stone/25 rounded px-2.5 py-1.5 font-merriweather text-[11px] text-dnd-parchment/85 placeholder-dnd-parchment/20 focus:border-dnd-gold/45 focus:outline-none"
                />
              </div>
              <div className="w-20">
                <label className="block font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1">PV Máx</label>
                <input
                  type="number" min={1} max={999}
                  value={app.maxHp}
                  onChange={e => { const v = +e.target.value; set('maxHp', v); set('hp', v) }}
                  className="w-full bg-black/30 border border-dnd-stone/25 rounded px-2.5 py-1.5 font-cinzel text-[11px] text-dnd-parchment/85 focus:border-dnd-gold/45 focus:outline-none text-center"
                />
              </div>
            </div>

            {/* Race */}
            <div>
              <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-2">Raça</p>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.entries(RACE_INFO) as [Race, typeof RACE_INFO[Race]][]).map(([id, info]) => (
                  <button key={id} onClick={() => setRace(id)}
                    className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded border transition-all ${
                      app.race === id
                        ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                        : 'border-dnd-stone/22 text-dnd-parchment/45 hover:border-dnd-gold/30 hover:text-dnd-parchment/70'
                    }`}>
                    <span className="text-base leading-none">{info.icon}</span>
                    <span className="font-cinzel text-[8px]">{info.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Class */}
            <div>
              <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-2">Classe</p>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.entries(CLASS_INFO) as [CharClass, typeof CLASS_INFO[CharClass]][]).map(([id, info]) => (
                  <button key={id} onClick={() => setClass(id)}
                    className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded border transition-all ${
                      app.charClass === id
                        ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                        : 'border-dnd-stone/22 text-dnd-parchment/45 hover:border-dnd-gold/30 hover:text-dnd-parchment/70'
                    }`}>
                    <span className="text-base leading-none">{info.icon}</span>
                    <span className="font-cinzel text-[8px]">{info.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Physical */}
            <div>
              <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-3">Físico</p>
              <div className="space-y-3">
                <OptionGrid
                  label="Tipo de Cabeça"
                  value={app.headType}
                  options={HEAD_TYPES as { id: HeadType; label: string; desc: string }[]}
                  onChange={v => set('headType', v)}
                />
                <OptionGrid
                  label="Tipo de Corpo"
                  value={app.bodyType}
                  options={BODY_TYPES as { id: BodyType; label: string; desc: string }[]}
                  onChange={v => set('bodyType', v)}
                />
                <OptionGrid
                  label="Traço Facial"
                  value={app.faceFeature}
                  options={FACE_FEATURES as { id: FaceFeature; label: string; desc: string }[]}
                  onChange={v => set('faceFeature', v)}
                />
              </div>
            </div>

            {/* Skin & Eyes */}
            <div>
              <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-3">Aparência</p>
              <div className="space-y-3">
                <ColorSwatch label="Pele" value={app.skinColor} presets={SKIN_PRESETS} onChange={v => set('skinColor', v)} />
                <ColorSwatch label="Olhos" value={app.eyeColor} presets={EYE_PRESETS} onChange={v => set('eyeColor', v)} />

                <div>
                  <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1">Cabelo</p>
                  <div className="flex flex-wrap gap-1">
                    {HAIR_STYLES.map(hs => (
                      <button key={hs.id} onClick={() => set('hairStyle', hs.id as HairStyle)}
                        className={`px-2 py-0.5 rounded font-cinzel text-[9px] border transition-all ${
                          app.hairStyle === hs.id
                            ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                            : 'border-dnd-stone/22 text-dnd-parchment/40 hover:border-dnd-gold/30'
                        }`}>
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorSwatch label="Cor do cabelo" value={app.hairColor} presets={HAIR_PRESETS} onChange={v => set('hairColor', v)} />
              </div>
            </div>

            {/* Equipment */}
            <div>
              <p className="font-cinzel text-[10px] uppercase tracking-widest text-dnd-gold/50 mb-3">Equipamento</p>
              <div className="space-y-3">
                <ColorSwatch label="Armadura / Roupa" value={app.primaryColor} presets={['#6a7a8a','#2a1050','#2a2018','#d8c880','#3a5a2a','#b8a050','#5a3018','#8a3a6a']} onChange={v => set('primaryColor', v)} />
                <ColorSwatch label="Detalhes / Acabamento" value={app.secondaryColor} presets={['#c0c8d0','#8844cc','#5a4030','#a08020','#1a3010','#7a6018','#3a1808','#4a1a3a']} onChange={v => set('secondaryColor', v)} />

                <div>
                  <p className="font-cinzel text-[9px] uppercase tracking-wider text-dnd-parchment/40 mb-1.5">Arma</p>
                  <div className="flex flex-wrap gap-1.5">
                    {WEAPONS.map(w => (
                      <button key={w.id} onClick={() => set('weapon', w.id as WeaponType)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded border font-cinzel text-[9px] transition-all ${
                          app.weapon === w.id
                            ? 'border-dnd-gold/60 bg-dnd-gold/10 text-dnd-gold'
                            : 'border-dnd-stone/22 text-dnd-parchment/40 hover:border-dnd-gold/30'
                        }`}>
                        <span>{w.icon}</span> {w.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right: 3D preview */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 relative">
              <CharacterPreview appearance={app} />
              <div className="absolute bottom-3 left-3 right-3 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
                <p className="font-cinzel text-[11px] text-dnd-gold">{app.name || '(sem nome)'}</p>
                <p className="font-cinzel text-[9px] text-dnd-parchment/50 mt-0.5">
                  {RACE_INFO[app.race].label} · {CLASS_INFO[app.charClass].label} · {app.maxHp} PV
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <div className="px-5 py-3 border-t border-dnd-gold/20 flex gap-2 flex-shrink-0">
          <button onClick={onClose}
            className="px-4 py-2 rounded border border-dnd-stone/25 font-cinzel text-[11px] text-dnd-parchment/50 hover:border-dnd-gold/30 hover:text-dnd-parchment/80 transition-all">
            Cancelar
          </button>
          <button
            onClick={() => { onSave(app); onClose() }}
            disabled={!app.name.trim()}
            className="flex-1 btn-dnd-primary flex items-center justify-center gap-2 py-2 disabled:opacity-35"
          >
            <Check className="w-3.5 h-3.5" />
            <span className="font-cinzel text-[11px]">
              {initial ? 'Salvar Personagem' : 'Criar Personagem'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
