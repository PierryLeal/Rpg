export const CLASSES = {
  barbarian: {
    id: 'barbarian',
    name: 'Bárbaro',
    nameEn: 'Barbarian',
    description: 'Um guerreiro feroz que canaliza fúria primordial em combate explosivo.',
    hitDie: 'd12',
    primaryAbility: ['str'],
    savingThrowProficiencies: ['str', 'con'],
    armorProficiencies: ['light', 'medium', 'shields'],
    weaponProficiencies: ['simple', 'martial'],
    skillChoices: 2,
    skillOptions: ['animal-handling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'],
    features: {
      1: [
        { name: 'Fúria', description: 'Pode entrar em Fúria como ação bônus. +2 ao dano, resistência a dano físico. Usos: 2 no nível 1.' },
        { name: 'Defesa sem Armadura', description: 'Sem armadura, CA = 10 + mod. DES + mod. CON.' }
      ],
      2: [{ name: 'Ataque Descuidado', description: 'Pode atacar com vantagem, mas ataques contra você têm vantagem.' }],
      3: [{ name: 'Sentido de Perigo', description: 'Vantagem em DEX contra efeitos visíveis.' }],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes em vez de uma por ação de Ataque.' }],
      7: [{ name: 'Instinto Selvagem', description: 'Não pode ser surpreendido enquanto não está incapacitado.' }],
    },
    subclasses: [
      { id: 'berserker', name: 'Caminho do Berserker', description: 'Fúria implacável sem limites.' },
      { id: 'totem-warrior', name: 'Caminho do Guerreiro Totêmico', description: 'Magia espiritual ligada à natureza.' }
    ]
  },
  bard: {
    id: 'bard',
    name: 'Bardo',
    nameEn: 'Bard',
    description: 'Um artista mágico que inspira aliados e confunde inimigos com música e magia.',
    hitDie: 'd8',
    primaryAbility: ['cha'],
    savingThrowProficiencies: ['dex', 'cha'],
    armorProficiencies: ['light'],
    weaponProficiencies: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'],
    skillChoices: 3,
    skillOptions: ['all'],
    spellcastingAbility: 'cha',
    features: {
      1: [
        { name: 'Conjuração', description: 'Usa Carisma para lançar magias.' },
        { name: 'Inspiração Bárdica', description: 'Concede dado de inspiração (d6) a aliados.' }
      ],
      2: [{ name: 'Jogo de Palavras', description: 'Usa ação bônus para ajudar aliado.' }],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes.' }, { name: 'Inspiração Bárdica', description: 'Dado sobe para d8.' }],
    },
    subclasses: [
      { id: 'lore', name: 'Colégio do Saber', description: 'Foco em magia e conhecimento.' },
      { id: 'valor', name: 'Colégio do Valor', description: 'Foco em combate e inspiração heroica.' }
    ]
  },
  cleric: {
    id: 'cleric',
    name: 'Clérigo',
    nameEn: 'Cleric',
    description: 'Um servo divino que canaliza o poder dos deuses para curar e destruir.',
    hitDie: 'd8',
    primaryAbility: ['wis'],
    savingThrowProficiencies: ['wis', 'cha'],
    armorProficiencies: ['light', 'medium', 'shields'],
    weaponProficiencies: ['simple'],
    skillChoices: 2,
    skillOptions: ['history', 'insight', 'medicine', 'persuasion', 'religion'],
    spellcastingAbility: 'wis',
    features: {
      1: [
        { name: 'Conjuração Divina', description: 'Usa Sabedoria para lançar magias.' },
        { name: 'Domínio Divino', description: 'Escolha um domínio que define poderes extras.' }
      ],
      2: [{ name: 'Canalizar Divindade', description: 'Usa poder da divindade. 1 uso por descanso curto.' }],
    },
    subclasses: [
      { id: 'life', name: 'Domínio da Vida', description: 'Foco em cura e proteção.' },
      { id: 'light', name: 'Domínio da Luz', description: 'Fogo sagrado e iluminação.' },
      { id: 'trickery', name: 'Domínio do Embuste', description: 'Ilusão e engano sagrado.' },
      { id: 'war', name: 'Domínio da Guerra', description: 'Foco em combate divino.' }
    ]
  },
  druid: {
    id: 'druid',
    name: 'Druida',
    nameEn: 'Druid',
    description: 'Um guardião da natureza que se transforma em animais e controla elementos.',
    hitDie: 'd8',
    primaryAbility: ['wis'],
    savingThrowProficiencies: ['int', 'wis'],
    armorProficiencies: ['light', 'medium', 'shields'],
    weaponProficiencies: ['clubs', 'daggers', 'darts', 'javelins', 'maces', 'quarterstaffs', 'scimitars', 'sickles', 'slings', 'spears'],
    skillChoices: 2,
    skillOptions: ['arcana', 'animal-handling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'],
    spellcastingAbility: 'wis',
    features: {
      1: [{ name: 'Druidico', description: 'Conhece a língua druídica secreta.' }],
      2: [{ name: 'Forma Selvagem', description: 'Transforma-se em animais. 2 usos por descanso curto.' }],
    },
    subclasses: [
      { id: 'land', name: 'Círculo da Terra', description: 'Magia elemental poderosa.' },
      { id: 'moon', name: 'Círculo da Lua', description: 'Transformações em animais poderosos.' }
    ]
  },
  fighter: {
    id: 'fighter',
    name: 'Guerreiro',
    nameEn: 'Fighter',
    description: 'Um mestre em armas e armaduras, o guerreiro domina todas as formas de combate.',
    hitDie: 'd10',
    primaryAbility: ['str', 'dex'],
    savingThrowProficiencies: ['str', 'con'],
    armorProficiencies: ['all', 'shields'],
    weaponProficiencies: ['simple', 'martial'],
    skillChoices: 2,
    skillOptions: ['acrobatics', 'animal-handling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'],
    features: {
      1: [
        { name: 'Estilo de Luta', description: 'Escolha um estilo de combate especializado.' },
        { name: 'Retomar o Fôlego', description: 'Recupera PV = dado de vida + mod. CON como ação bônus. 1 uso por descanso curto.' }
      ],
      2: [{ name: 'Surto de Ação', description: 'Executa uma ação adicional. 1 uso por descanso curto.' }],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes.' }],
      11: [{ name: 'Ataque Extra', description: 'Ataca três vezes.' }],
      20: [{ name: 'Ataque Extra', description: 'Ataca quatro vezes.' }],
    },
    subclasses: [
      { id: 'champion', name: 'Campeão', description: 'Acertos críticos aprimorados.' },
      { id: 'battle-master', name: 'Mestre de Batalha', description: 'Manobras de combate táticas.' },
      { id: 'eldritch-knight', name: 'Cavaleiro Místico', description: 'Combina magia com combate.' }
    ]
  },
  monk: {
    id: 'monk',
    name: 'Monge',
    nameEn: 'Monk',
    description: 'Um artista marcial que canaliza ki para executar feitos sobre-humanos.',
    hitDie: 'd8',
    primaryAbility: ['dex', 'wis'],
    savingThrowProficiencies: ['str', 'dex'],
    armorProficiencies: [],
    weaponProficiencies: ['simple', 'shortswords'],
    skillChoices: 2,
    skillOptions: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'],
    features: {
      1: [
        { name: 'Artes Marciais', description: 'Usa DES em vez de FOR com armas monásticas. Dano: d4.' },
        { name: 'Defesa sem Armadura', description: 'CA = 10 + mod. DES + mod. SAB sem armadura.' }
      ],
      2: [
        { name: 'Ki', description: 'Pontos de ki para poderes especiais. Quantidade = nível.' },
        { name: 'Chuva de Golpes', description: 'Gasta 1 ki para atacar duas vezes como ação bônus.' }
      ],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes.' }],
    },
    subclasses: [
      { id: 'open-hand', name: 'Caminho da Mão Aberta', description: 'Mestre das artes marciais.' },
      { id: 'shadow', name: 'Caminho da Sombra', description: 'Monge furtivo e misterioso.' }
    ]
  },
  paladin: {
    id: 'paladin',
    name: 'Paladino',
    nameEn: 'Paladin',
    description: 'Um guerreiro sagrado juramentado a servir uma causa divina justa.',
    hitDie: 'd10',
    primaryAbility: ['str', 'cha'],
    savingThrowProficiencies: ['wis', 'cha'],
    armorProficiencies: ['all', 'shields'],
    weaponProficiencies: ['simple', 'martial'],
    skillChoices: 2,
    skillOptions: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'],
    spellcastingAbility: 'cha',
    features: {
      1: [
        { name: 'Detecção do Divino', description: 'Como ação, detecta criaturas celestiais, infernais e mortos-vivos.' },
        { name: 'Imposição de Mãos', description: 'Pool de cura = nível × 5. Cura como ação.' }
      ],
      2: [
        { name: 'Estilo de Luta', description: 'Escolhe um estilo de combate.' },
        { name: 'Conjuração', description: 'Lança magias de paladino usando Carisma.' },
        { name: 'Golpe Divino', description: 'Gasta espaço de magia para adicionar dano radiante.' }
      ],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes.' }],
    },
    subclasses: [
      { id: 'devotion', name: 'Juramento de Devoção', description: 'Paladino clássico do bem.' },
      { id: 'ancients', name: 'Juramento dos Antigos', description: 'Guardião da natureza e da luz.' },
      { id: 'vengeance', name: 'Juramento de Vingança', description: 'Caçador implacável do mal.' }
    ]
  },
  ranger: {
    id: 'ranger',
    name: 'Patrulheiro',
    nameEn: 'Ranger',
    description: 'Um rastreador selvagem especializado em combate em terrenos hostis.',
    hitDie: 'd10',
    primaryAbility: ['dex', 'wis'],
    savingThrowProficiencies: ['str', 'dex'],
    armorProficiencies: ['light', 'medium', 'shields'],
    weaponProficiencies: ['simple', 'martial'],
    skillChoices: 3,
    skillOptions: ['animal-handling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'],
    spellcastingAbility: 'wis',
    features: {
      1: [
        { name: 'Inimigo Favorito', description: 'Escolhe um tipo de inimigo. Vantagem em rastrear e bônus em dano.' },
        { name: 'Explorador Natural', description: 'Escolhe um tipo de terreno favorito.' }
      ],
      2: [
        { name: 'Estilo de Luta', description: 'Escolhe um estilo de combate.' },
        { name: 'Conjuração', description: 'Lança magias de patrulheiro usando Sabedoria.' }
      ],
      5: [{ name: 'Ataque Extra', description: 'Ataca duas vezes.' }],
    },
    subclasses: [
      { id: 'hunter', name: 'Caçador', description: 'Especialista em abater presas.' },
      { id: 'beast-master', name: 'Mestre das Feras', description: 'Companheiro animal de combate.' }
    ]
  },
  rogue: {
    id: 'rogue',
    name: 'Ladino',
    nameEn: 'Rogue',
    description: 'Um especialista furtivo que elimina inimigos com ataques precisos e trapaças.',
    hitDie: 'd8',
    primaryAbility: ['dex'],
    savingThrowProficiencies: ['dex', 'int'],
    armorProficiencies: ['light'],
    weaponProficiencies: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'],
    skillChoices: 4,
    skillOptions: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight-of-hand', 'stealth'],
    features: {
      1: [
        { name: 'Especiaria', description: 'Proficiência em ferramentas de ladrão, instrumentos de disfarce e um idioma extra.' },
        { name: 'Ataque Furtivo', description: 'Dano extra 1d6 quando tem vantagem ou aliado adjacente.' }
      ],
      2: [{ name: 'Ação Ardilosa', description: 'Usa ação bônus para Disparada, Desengajamento ou Esconder.' }],
      5: [{ name: 'Esquiva Sobrenatural', description: 'Usa reação para reduzir dano à metade.' }],
    },
    subclasses: [
      { id: 'thief', name: 'Ladrão', description: 'Especialista em roubo e objetos.' },
      { id: 'assassin', name: 'Assassino', description: 'Mestre do disfarce e eliminação.' },
      { id: 'arcane-trickster', name: 'Trapaceiro Arcano', description: 'Combina furtividade com magia.' }
    ]
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Feiticeiro',
    nameEn: 'Sorcerer',
    description: 'Um mago cujos poderes emanam de um poder mágico inato e ancestral.',
    hitDie: 'd6',
    primaryAbility: ['cha'],
    savingThrowProficiencies: ['con', 'cha'],
    armorProficiencies: [],
    weaponProficiencies: ['daggers', 'darts', 'slings', 'quarterstaffs', 'light-crossbows'],
    skillChoices: 2,
    skillOptions: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'],
    spellcastingAbility: 'cha',
    features: {
      1: [
        { name: 'Conjuração', description: 'Usa Carisma para lançar magias.' },
        { name: 'Origem Feérica', description: 'Escolhe a origem de seus poderes mágicos.' }
      ],
      2: [{ name: 'Pontos de Feitiçaria', description: 'Pontos = nível. Pode criar espaços de magia ou usar metamagias.' }],
    },
    subclasses: [
      { id: 'draconic', name: 'Ancestral Dracônico', description: 'Poderes de dragão.' },
      { id: 'wild-magic', name: 'Magia Selvagem', description: 'Magia caótica e imprevisível.' }
    ]
  },
  warlock: {
    id: 'warlock',
    name: 'Bruxo',
    nameEn: 'Warlock',
    description: 'Um conjurador que obtém poderes por meio de um pacto com ser sobrenatural.',
    hitDie: 'd8',
    primaryAbility: ['cha'],
    savingThrowProficiencies: ['wis', 'cha'],
    armorProficiencies: ['light'],
    weaponProficiencies: ['simple'],
    skillChoices: 2,
    skillOptions: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'],
    spellcastingAbility: 'cha',
    features: {
      1: [
        { name: 'Patrono Sobrenatural', description: 'Faz um pacto com entidade poderosa.' },
        { name: 'Magia do Pacto', description: 'Espaços de magia recuperados por descanso curto.' }
      ],
      2: [{ name: 'Dádivas Místicas', description: 'Escolhe dádivas que expandem os poderes do pacto.' }],
    },
    subclasses: [
      { id: 'archfey', name: 'O Arquifada', description: 'Pacto com senhor feérico.' },
      { id: 'fiend', name: 'O Diabo', description: 'Pacto com lorde infernal.' },
      { id: 'great-old-one', name: 'O Grande Ancião', description: 'Pacto com entidade cósmica.' }
    ]
  },
  wizard: {
    id: 'wizard',
    name: 'Mago',
    nameEn: 'Wizard',
    description: 'Um estudioso da magia que molda o mundo através do conhecimento arcano.',
    hitDie: 'd6',
    primaryAbility: ['int'],
    savingThrowProficiencies: ['int', 'wis'],
    armorProficiencies: [],
    weaponProficiencies: ['daggers', 'darts', 'slings', 'quarterstaffs', 'light-crossbows'],
    skillChoices: 2,
    skillOptions: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'],
    spellcastingAbility: 'int',
    features: {
      1: [
        { name: 'Conjuração', description: 'Usa Inteligência para lançar magias.' },
        { name: 'Recuperar Arcano', description: 'Uma vez por dia, recupera espaços de magia como ação bônus.' }
      ],
      2: [{ name: 'Tradição Arcana', description: 'Especializa em uma escola de magia.' }],
    },
    subclasses: [
      { id: 'abjuration', name: 'Abjuração', description: 'Especialista em magias de proteção.' },
      { id: 'conjuration', name: 'Conjuração', description: 'Invoca criaturas e objetos.' },
      { id: 'divination', name: 'Adivinhação', description: 'Vislumbra o futuro.' },
      { id: 'enchantment', name: 'Encantamento', description: 'Controla mentes.' },
      { id: 'evocation', name: 'Evocação', description: 'Magias de dano poderosas.' },
      { id: 'illusion', name: 'Ilusão', description: 'Magias enganosas.' },
      { id: 'necromancy', name: 'Necromancia', description: 'Controla mortos e força vital.' },
      { id: 'transmutation', name: 'Transmutação', description: 'Transforma matéria e criaturas.' }
    ]
  }
} as const

export type ClassId = keyof typeof CLASSES

export function getProficiencyBonus(level: number): number {
  if (level <= 4) return 2
  if (level <= 8) return 3
  if (level <= 12) return 4
  if (level <= 16) return 5
  return 6
}

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}
