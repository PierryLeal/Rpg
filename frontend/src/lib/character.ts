// ── Character appearance types ─────────────────────────────────────────────────

export type Race        = 'human' | 'elf' | 'dwarf' | 'orc' | 'halfling' | 'tiefling' | 'dragonborn'
export type CharClass   = 'warrior' | 'mage' | 'rogue' | 'cleric' | 'ranger' | 'paladin' | 'barbarian' | 'bard'
export type HairStyle   = 'short' | 'long' | 'bald' | 'mohawk' | 'braids' | 'wild'
export type WeaponType  = 'sword' | 'staff' | 'dagger' | 'bow' | 'axe' | 'hammer' | 'none'
export type HeadType    = 'round' | 'angular' | 'oval' | 'square'
export type BodyType    = 'slim' | 'average' | 'muscular' | 'stout'
export type FaceFeature = 'clean' | 'beard' | 'scar' | 'markings'

export interface CharacterAppearance {
  race:           Race
  charClass:      CharClass
  name:           string
  skinColor:      string
  hairStyle:      HairStyle
  hairColor:      string
  eyeColor:       string
  primaryColor:   string   // armor / robe main color
  secondaryColor: string   // trim / accent color
  headType:       HeadType
  bodyType:       BodyType
  faceFeature:    FaceFeature
  weapon:         WeaponType
  hp:             number
  maxHp:          number
}

// ── Race / class metadata ──────────────────────────────────────────────────────

export const RACE_INFO: Record<Race, {
  label: string; icon: string; defaultSkin: string
  heightScale: number; widthScale: number
  defaultHead: HeadType; defaultBody: BodyType; defaultFace: FaceFeature
  description: string
}> = {
  human:      {
    label: 'Humano',     icon: '🧑', defaultSkin: '#d4a070',
    heightScale: 1.00, widthScale: 1.00,
    defaultHead: 'round',   defaultBody: 'average',  defaultFace: 'clean',
    description: 'Versáteis e determinados, humanos dominam todas as áreas com esforço e ambição.',
  },
  elf:        {
    label: 'Elfo',       icon: '🧝', defaultSkin: '#e8c8a0',
    heightScale: 1.10, widthScale: 0.88,
    defaultHead: 'oval',    defaultBody: 'slim',     defaultFace: 'clean',
    description: 'Graciosos e de vida longa, elfos são mestres da magia, da arte e do arco.',
  },
  dwarf:      {
    label: 'Anão',       icon: '🧔', defaultSkin: '#c08050',
    heightScale: 0.80, widthScale: 1.22,
    defaultHead: 'square',  defaultBody: 'stout',    defaultFace: 'beard',
    description: 'Robustos e honrados, anões são guerreiros e artesãos incomparáveis nas profundezas.',
  },
  orc:        {
    label: 'Orc',        icon: '👹', defaultSkin: '#5a8a2a',
    heightScale: 1.06, widthScale: 1.18,
    defaultHead: 'square',  defaultBody: 'muscular', defaultFace: 'markings',
    description: 'Imponentes e ferozes, orcs provam seu valor no campo de batalha com força bruta.',
  },
  halfling:   {
    label: 'Halfling',   icon: '🧒', defaultSkin: '#d4a070',
    heightScale: 0.70, widthScale: 0.96,
    defaultHead: 'round',   defaultBody: 'stout',    defaultFace: 'clean',
    description: 'Pequenos e sortudos, halflings possuem coragem desproporcional ao seu tamanho.',
  },
  tiefling:   {
    label: 'Tiefling',   icon: '😈', defaultSkin: '#8a4a8a',
    heightScale: 1.02, widthScale: 1.00,
    defaultHead: 'angular', defaultBody: 'slim',     defaultFace: 'markings',
    description: 'Com herança infernal, tieflings carregam o estigma e o poder sombrio dos demônios.',
  },
  dragonborn: {
    label: 'Dragonborn', icon: '🐲', defaultSkin: '#7a8a4a',
    heightScale: 1.12, widthScale: 1.16,
    defaultHead: 'angular', defaultBody: 'muscular', defaultFace: 'clean',
    description: 'Descendentes de dragões, dragonborn respiram a essência do poder dracônico.',
  },
}

export const CLASS_INFO: Record<CharClass, {
  label: string; icon: string
  primaryColor: string; secondaryColor: string
  weapon: WeaponType; hp: number
  hitDie: string; description: string
}> = {
  warrior:   {
    label: 'Guerreiro',  icon: '⚔️',
    primaryColor: '#5a6a7a', secondaryColor: '#3a4a5a', weapon: 'sword',  hp: 65,
    hitDie: 'd10', description: 'Mestre de todas as armas e armaduras, o guerreiro domina qualquer campo de batalha.',
  },
  mage:      {
    label: 'Mago',       icon: '🔮',
    primaryColor: '#2a1050', secondaryColor: '#8844cc', weapon: 'staff',  hp: 38,
    hitDie: 'd6',  description: 'Estudioso do arcano, o mago conjura magias devastadoras com intelecto aguçado.',
  },
  rogue:     {
    label: 'Ladino',     icon: '🗡️',
    primaryColor: '#2a2018', secondaryColor: '#5a4030', weapon: 'dagger', hp: 48,
    hitDie: 'd8',  description: 'Ágil e furtivo, o ladino ataca nas sombras e descobre armadilhas antes de ativá-las.',
  },
  cleric:    {
    label: 'Clérigo',    icon: '✝️',
    primaryColor: '#d8c880', secondaryColor: '#a08020', weapon: 'hammer', hp: 55,
    hitDie: 'd8',  description: 'Servo de uma divindade, o clérigo canaliza poder sagrado para curar e destruir.',
  },
  ranger:    {
    label: 'Guardião',   icon: '🏹',
    primaryColor: '#3a5a2a', secondaryColor: '#1a3010', weapon: 'bow',    hp: 52,
    hitDie: 'd10', description: 'Explorador das terras selvagens, o guardião é caçador e defensor da natureza.',
  },
  paladin:   {
    label: 'Paladino',   icon: '🛡️',
    primaryColor: '#b8a050', secondaryColor: '#7a6018', weapon: 'sword',  hp: 60,
    hitDie: 'd10', description: 'Guerreiro sagrado que une força de armas com poder divino e juramentos invioláveis.',
  },
  barbarian: {
    label: 'Bárbaro',    icon: '🪓',
    primaryColor: '#5a3018', secondaryColor: '#3a1808', weapon: 'axe',    hp: 72,
    hitDie: 'd12', description: 'A fúria do bárbaro transforma cada golpe em força devastadora além do limite humano.',
  },
  bard:      {
    label: 'Bardo',      icon: '🎵',
    primaryColor: '#8a3a6a', secondaryColor: '#4a1a3a', weapon: 'dagger', hp: 44,
    hitDie: 'd8',  description: 'Com palavras e músicas, o bardo inspira aliados e confunde inimigos com magia.',
  },
}

// ── Appearance option arrays ───────────────────────────────────────────────────

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short',  label: 'Curto'    },
  { id: 'long',   label: 'Longo'    },
  { id: 'bald',   label: 'Careca'   },
  { id: 'mohawk', label: 'Moicano'  },
  { id: 'braids', label: 'Tranças'  },
  { id: 'wild',   label: 'Selvagem' },
]

export const HEAD_TYPES: { id: HeadType; label: string; desc: string }[] = [
  { id: 'round',   label: 'Redonda',  desc: 'Face arredondada e suave'    },
  { id: 'oval',    label: 'Oval',     desc: 'Rosto alongado e elegante'   },
  { id: 'angular', label: 'Angular',  desc: 'Traços marcados e afiados'   },
  { id: 'square',  label: 'Quadrada', desc: 'Maxilar forte e imponente'   },
]

export const BODY_TYPES: { id: BodyType; label: string; desc: string }[] = [
  { id: 'slim',     label: 'Esguio',    desc: 'Corpo leve e ágil'         },
  { id: 'average',  label: 'Médio',     desc: 'Constituição equilibrada'  },
  { id: 'muscular', label: 'Musculoso', desc: 'Músculos proeminentes'     },
  { id: 'stout',    label: 'Robusto',   desc: 'Corpo largo e resistente'  },
]

export const FACE_FEATURES: { id: FaceFeature; label: string; desc: string }[] = [
  { id: 'clean',    label: 'Limpo',    desc: 'Sem traços marcantes'       },
  { id: 'beard',    label: 'Barba',    desc: 'Barba bem aparada'          },
  { id: 'scar',     label: 'Cicatriz', desc: 'Marca de batalha'           },
  { id: 'markings', label: 'Marcas',   desc: 'Tatuagens ou pinturas rituais' },
]

export const WEAPONS: { id: WeaponType; label: string; icon: string }[] = [
  { id: 'sword',  label: 'Espada',  icon: '⚔️'  },
  { id: 'staff',  label: 'Cajado',  icon: '🔮'  },
  { id: 'dagger', label: 'Adaga',   icon: '🗡️'  },
  { id: 'bow',    label: 'Arco',    icon: '🏹'  },
  { id: 'axe',    label: 'Machado', icon: '🪓'  },
  { id: 'hammer', label: 'Martelo', icon: '🔨'  },
  { id: 'none',   label: 'Nenhuma', icon: '✋'  },
]

export const SKIN_PRESETS = [
  '#f5d5a0', '#e8c090', '#d4a070', '#c08050',
  '#a06030', '#7a4020', '#5a8a2a', '#8a4a8a',
]

export const HAIR_PRESETS = [
  '#1a0a00', '#4a2a0a', '#8a5a20', '#c8a050',
  '#e8d890', '#f0f0f0', '#c83030', '#3050a0',
]

export const EYE_PRESETS = [
  '#3a5a8a', '#2a6a3a', '#8a5a2a', '#8a2a2a',
  '#5a3a8a', '#1a1a1a', '#d4c8a0', '#cc44cc',
]

// ── Factory ────────────────────────────────────────────────────────────────────

export function defaultAppearance(race: Race = 'human', charClass: CharClass = 'warrior'): CharacterAppearance {
  const ri = RACE_INFO[race]
  const ci = CLASS_INFO[charClass]
  return {
    race,
    charClass,
    name:           '',
    skinColor:      ri.defaultSkin,
    hairStyle:      'short',
    hairColor:      '#4a2a0a',
    eyeColor:       race === 'orc' ? '#c83030' : race === 'tiefling' ? '#cc44cc' : '#3a5a8a',
    primaryColor:   ci.primaryColor,
    secondaryColor: ci.secondaryColor,
    headType:       ri.defaultHead,
    bodyType:       ri.defaultBody,
    faceFeature:    ri.defaultFace,
    weapon:         ci.weapon,
    hp:             ci.hp,
    maxHp:          ci.hp,
  }
}
