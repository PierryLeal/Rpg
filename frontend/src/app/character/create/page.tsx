'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { StepRace }       from '@/components/character/steps/StepRace'
import { StepClass }      from '@/components/character/steps/StepClass'
import { StepAppearance } from '@/components/character/steps/StepAppearance'
import { StepAttributes } from '@/components/character/steps/StepAttributes'
import { StepBackground } from '@/components/character/steps/StepBackground'
import { StepReview }     from '@/components/character/steps/StepReview'

export interface CharacterDraft {
  name:              string
  race:              string
  subrace?:          string
  class:             string
  subclass?:         string
  background:        string
  alignment:         string
  strength:          number
  dexterity:         number
  constitution:      number
  intelligence:      number
  wisdom:            number
  charisma:          number
  personalityTraits: string
  ideals:            string
  bonds:             string
  flaws:             string
  backstory:         string
  // appearance
  skinColor:         string
  hairStyle:         string
  hairColor:         string
  eyeColor:          string
  primaryColor:      string
  secondaryColor:    string
  headType:          string
  bodyType:          string
  faceFeature:       string
  weapon:            string
}

const INITIAL_DRAFT: CharacterDraft = {
  name: '', race: '', subrace: '', class: '', subclass: '',
  background: '', alignment: '',
  strength: 10, dexterity: 10, constitution: 10,
  intelligence: 10, wisdom: 10, charisma: 10,
  personalityTraits: '', ideals: '', bonds: '', flaws: '', backstory: '',
  // appearance defaults (filled from race/class in StepAppearance)
  skinColor: '', hairStyle: 'short', hairColor: '#4a2a0a',
  eyeColor: '#3a5a8a', primaryColor: '', secondaryColor: '',
  headType: 'round', bodyType: 'average', faceFeature: 'clean', weapon: '',
}

const STEPS = [
  { id: 'race',       label: 'Raça',      icon: '🧝' },
  { id: 'class',      label: 'Classe',    icon: '⚔️' },
  { id: 'appearance', label: 'Aparência', icon: '🎨' },
  { id: 'attributes', label: 'Atributos', icon: '🎲' },
  { id: 'background', label: 'História',  icon: '📖' },
  { id: 'review',     label: 'Revisão',   icon: '✅' },
]

export default function CreateCharacterPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<CharacterDraft>(INITIAL_DRAFT)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function update(partial: Partial<CharacterDraft>) {
    setDraft(prev => ({ ...prev, ...partial }))
  }

  function canAdvance(): boolean {
    if (step === 0) return !!draft.race
    if (step === 1) return !!draft.class
    if (step === 2) return !!draft.name.trim()
    if (step === 3) return !!(draft.strength && draft.dexterity)
    if (step === 4) return !!draft.background
    return true
  }

  async function handleSubmit() {
    setIsSubmitting(true)
    try {
      const { data } = await api.post('/characters', draft)
      toast.success(`${draft.name} está pronto para aventuras!`)
      router.push(`/character/${data.id}`)
    } catch {
      toast.error('Erro ao criar personagem. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-dnd-dark-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-dnd-gold/20 px-6 py-4 flex items-center justify-between">
        <button onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 text-dnd-parchment/60 hover:text-dnd-gold transition-colors font-cinzel text-sm">
          <ChevronLeft className="w-4 h-4" /> Dashboard
        </button>
        <h1 className="font-cinzel-decorative font-bold text-dnd-gold">Criação de Personagem</h1>
        <div className="w-24" />
      </header>

      {/* Step Progress */}
      <div className="px-6 py-4 border-b border-dnd-gold/10">
        <div className="max-w-4xl mx-auto flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <button
                onClick={() => i < step && setStep(i)}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded text-[10px] font-cinzel transition-all duration-200 ${
                  i === step ? 'bg-dnd-gold/20 text-dnd-gold border border-dnd-gold/40'
                  : i < step ? 'text-dnd-gold/60 hover:text-dnd-gold cursor-pointer'
                  : 'text-dnd-stone-light/40 cursor-not-allowed'
                }`}
              >
                <span>{s.icon}</span>
                <span className="hidden sm:block">{s.label}</span>
                {i < step && <Check className="w-3 h-3 ml-1 text-dnd-gold" />}
              </button>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-0.5 ${i < step ? 'bg-dnd-gold/40' : 'bg-dnd-stone/20'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && <StepRace       draft={draft} update={update} />}
              {step === 1 && <StepClass      draft={draft} update={update} />}
              {step === 2 && <StepAppearance draft={draft} update={update} />}
              {step === 3 && <StepAttributes draft={draft} update={update} />}
              {step === 4 && <StepBackground draft={draft} update={update} />}
              {step === 5 && <StepReview     draft={draft} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="border-t border-dnd-gold/20 px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-dnd-secondary flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Voltar
          </button>

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canAdvance()}
              className="btn-dnd-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !draft.name.trim()}
              className="btn-dnd-primary flex items-center gap-2 disabled:opacity-40"
            >
              {isSubmitting ? 'Forjando...' : 'Criar Personagem'} <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
