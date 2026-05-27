'use client'

import type { CharacterDraft } from '@/app/character/create/page'

const BACKGROUNDS = [
  { id: 'acolyte', name: 'Acólito', desc: 'Serviu num templo ou culto religioso.', skills: ['Intuição', 'Religião'] },
  { id: 'criminal', name: 'Criminoso', desc: 'Vida às margens da lei, com contatos no submundo.', skills: ['Enganação', 'Furtividade'] },
  { id: 'folk-hero', name: 'Herói do Povo', desc: 'Surgiu do povo comum para defender sua gente.', skills: ['Adestrar Animais', 'Sobrevivência'] },
  { id: 'noble', name: 'Nobre', desc: 'Nasceu em família privilegiada com status social.', skills: ['História', 'Persuasão'] },
  { id: 'sage', name: 'Sábio', desc: 'Dedicou a vida ao estudo e pesquisa do conhecimento.', skills: ['Arcanismo', 'História'] },
  { id: 'soldier', name: 'Soldado', desc: 'Veterano de guerra que serviu num exército.', skills: ['Atletismo', 'Intimidação'] },
  { id: 'outlander', name: 'Forasteiro', desc: 'Cresceu nas regiões selvagens, longe da civilização.', skills: ['Atletismo', 'Sobrevivência'] },
  { id: 'entertainer', name: 'Artista', desc: 'Vive de performance, música, dança ou teatro.', skills: ['Acrobacia', 'Atuação'] },
  { id: 'guild-artisan', name: 'Artesão de Guilda', desc: 'Membro de uma guilda comercial ou artesanal.', skills: ['Intuição', 'Persuasão'] },
  { id: 'hermit', name: 'Eremita', desc: 'Viveu em reclusão em busca de conhecimento interior.', skills: ['Medicina', 'Religião'] },
  { id: 'urchin', name: 'Órfão de Rua', desc: 'Cresceu nas ruas, sobrevivendo por conta própria.', skills: ['Prestidigitação', 'Furtividade'] },
  { id: 'charlatan', name: 'Charlatão', desc: 'Mestre da enganação e dos disfarces.', skills: ['Enganação', 'Prestidigitação'] },
]

const ALIGNMENTS = [
  { id: 'LG', name: 'Leal e Bom' }, { id: 'NG', name: 'Neutro e Bom' }, { id: 'CG', name: 'Caótico e Bom' },
  { id: 'LN', name: 'Leal e Neutro' }, { id: 'TN', name: 'Neutro Verdadeiro' }, { id: 'CN', name: 'Caótico e Neutro' },
  { id: 'LE', name: 'Leal e Mau' }, { id: 'NE', name: 'Neutro e Mau' }, { id: 'CE', name: 'Caótico e Mau' },
]

interface Props { draft: CharacterDraft; update: (p: Partial<CharacterDraft>) => void }

export function StepBackground({ draft, update }: Props) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="dnd-title text-2xl mb-1">História & Personalidade</h2>
        <p className="font-merriweather text-dnd-parchment/60 text-sm">
          Defina o passado do seu personagem, sua visão de mundo e traços marcantes.
        </p>
      </div>

      {/* Background */}
      <section className="mb-8">
        <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Antecedente *</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BACKGROUNDS.map(bg => (
            <button
              key={bg.id}
              onClick={() => update({ background: bg.id })}
              className={`p-3 rounded border-2 text-left transition-all duration-200 hover:scale-[1.02] ${
                draft.background === bg.id
                  ? 'border-dnd-gold bg-dnd-gold/10 shadow-dnd'
                  : 'border-dnd-stone/30 hover:border-dnd-gold/40 bg-dnd-shadow/20'
              }`}
            >
              <p className={`font-cinzel text-sm font-semibold mb-1 ${draft.background === bg.id ? 'text-dnd-gold' : 'text-dnd-parchment'}`}>
                {bg.name}
              </p>
              <p className="font-merriweather text-xs text-dnd-parchment/50 leading-relaxed mb-2">{bg.desc}</p>
              <p className="font-cinzel text-[10px] text-dnd-gold/40">{bg.skills.join(', ')}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Alignment */}
      <section className="mb-8">
        <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Alinhamento</h3>
        <div className="grid grid-cols-3 gap-2">
          {ALIGNMENTS.map(al => (
            <button
              key={al.id}
              onClick={() => update({ alignment: al.id })}
              className={`py-2 px-3 rounded border text-center font-cinzel text-xs transition-all duration-200 ${
                draft.alignment === al.id
                  ? 'border-dnd-gold bg-dnd-gold/10 text-dnd-gold'
                  : 'border-dnd-stone/20 text-dnd-parchment/50 hover:border-dnd-gold/30'
              }`}
            >
              {al.name}
            </button>
          ))}
        </div>
      </section>

      {/* Personality */}
      <section className="space-y-4">
        <h3 className="font-cinzel text-dnd-gold/70 uppercase tracking-widest text-xs mb-4">Personalidade (opcional)</h3>
        {[
          { key: 'personalityTraits', label: 'Traços de Personalidade', placeholder: 'Como você age no dia a dia? Seus maneirismos, hábitos...' },
          { key: 'ideals', label: 'Ideais', placeholder: 'O que você valoriza? Quais princípios guiam suas ações?' },
          { key: 'bonds', label: 'Vínculos', placeholder: 'O que ou quem você não consegue abandonar?' },
          { key: 'flaws', label: 'Defeitos', placeholder: 'Qual é sua fraqueza? O que pode ser usado contra você?' },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block font-cinzel text-xs text-dnd-gold/60 uppercase tracking-widest mb-2">{label}</label>
            <textarea
              value={draft[key as keyof CharacterDraft] as string}
              onChange={e => update({ [key]: e.target.value })}
              placeholder={placeholder}
              rows={2}
              className="input-dnd resize-none"
            />
          </div>
        ))}

        <div>
          <label className="block font-cinzel text-xs text-dnd-gold/60 uppercase tracking-widest mb-2">História do Personagem</label>
          <textarea
            value={draft.backstory}
            onChange={e => update({ backstory: e.target.value })}
            placeholder="Conte a história de vida do seu personagem... De onde veio? O que o trouxe até aqui?"
            rows={4}
            className="input-dnd resize-none"
          />
        </div>
      </section>
    </div>
  )
}
