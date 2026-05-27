export const RACES = {
  human: {
    id: 'human',
    name: 'Humano',
    nameEn: 'Human',
    description: 'Versáteis e ambiciosos, os humanos são a raça mais comum e adaptável.',
    traits: ['Versátil (+1 em todos os atributos)'],
    abilityScoreIncrease: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    speed: 30,
    size: 'Medium',
    languages: ['Comum'],
    features: [
      { name: 'Versatilidade', description: 'Você ganha proficiência em uma perícia de sua escolha.' }
    ],
    subraces: []
  },
  elf: {
    id: 'elf',
    name: 'Elfo',
    nameEn: 'Elf',
    description: 'Seres mágicos de graça e perfeição, os elfos vivem por milênios.',
    traits: ['Visão no escuro 60 pés', 'Ancestral Feérico', 'Sentidos Aguçados', 'Transe'],
    abilityScoreIncrease: { dex: 2 },
    speed: 30,
    size: 'Medium',
    languages: ['Comum', 'Élfico'],
    features: [
      { name: 'Sentidos Aguçados', description: 'Proficiência na perícia Percepção.' },
      { name: 'Ancestral Feérico', description: 'Vantagem em testes de resistência contra ser enfeitiçado.' },
      { name: 'Transe', description: 'Não precisa dormir; medita 4 horas em vez de descansar 8 horas.' }
    ],
    subraces: [
      {
        id: 'high-elf',
        name: 'Alto Elfo',
        abilityScoreIncrease: { int: 1 },
        features: [{ name: 'Truque', description: 'Você conhece um truque do mago.' }]
      },
      {
        id: 'wood-elf',
        name: 'Elfo da Floresta',
        abilityScoreIncrease: { wis: 1 },
        features: [
          { name: 'Passo Ligeiro', description: 'Sua velocidade aumenta para 35 pés.' },
          { name: 'Máscara da Floresta', description: 'Pode tentar se esconder em terreno natural.' }
        ]
      },
      {
        id: 'dark-elf',
        name: 'Drow',
        abilityScoreIncrease: { cha: 1 },
        features: [
          { name: 'Visão no Escuro Superior', description: 'Visão no escuro de 120 pés.' },
          { name: 'Magia Drow', description: 'Você conhece o truque Luzes Dançantes.' }
        ]
      }
    ]
  },
  dwarf: {
    id: 'dwarf',
    name: 'Anão',
    nameEn: 'Dwarf',
    description: 'Robustos e durões, os anões são conhecidos por sua resistência e trabalho artesanal.',
    traits: ['Visão no escuro 60 pés', 'Resistência Anã', 'Treinamento com Armas', 'Conhecimento de Ferramentas'],
    abilityScoreIncrease: { con: 2 },
    speed: 25,
    size: 'Medium',
    languages: ['Comum', 'Anão'],
    features: [
      { name: 'Resistência Anã', description: 'Vantagem em testes de resistência contra veneno.' },
      { name: 'Fortitude Anã', description: 'Velocidade não reduz por armadura pesada.' }
    ],
    subraces: [
      {
        id: 'hill-dwarf',
        name: 'Anão da Colina',
        abilityScoreIncrease: { wis: 1 },
        features: [{ name: 'Tenacidade Anã', description: '+1 ponto de vida por nível.' }]
      },
      {
        id: 'mountain-dwarf',
        name: 'Anão da Montanha',
        abilityScoreIncrease: { str: 2 },
        features: [{ name: 'Treinamento com Armaduras Anão', description: 'Proficiência em armaduras leves e médias.' }]
      }
    ]
  },
  halfling: {
    id: 'halfling',
    name: 'Halfling',
    nameEn: 'Halfling',
    description: 'Pequenos e afortunados, os halflings são conhecidos por sua sorte extraordinária.',
    traits: ['Sortudo', 'Bravo', 'Agilidade Halfling'],
    abilityScoreIncrease: { dex: 2 },
    speed: 25,
    size: 'Small',
    languages: ['Comum', 'Halfling'],
    features: [
      { name: 'Sortudo', description: 'Quando rola 1 em ataque, atributo ou teste de resistência, pode relançar.' },
      { name: 'Bravo', description: 'Vantagem em testes de resistência contra medo.' }
    ],
    subraces: [
      {
        id: 'lightfoot',
        name: 'Pés-Leves',
        abilityScoreIncrease: { cha: 1 },
        features: [{ name: 'Naturalmente Furtivo', description: 'Pode tentar se esconder atrás de criaturas maiores.' }]
      }
    ]
  },
  dragonborn: {
    id: 'dragonborn',
    name: 'Draconato',
    nameEn: 'Dragonborn',
    description: 'Descendentes de dragões, os draconatos carregam a magia do sangue dracônico.',
    traits: ['Sopro Dracônico', 'Resistência Dracônica'],
    abilityScoreIncrease: { str: 2, cha: 1 },
    speed: 30,
    size: 'Medium',
    languages: ['Comum', 'Dracônico'],
    features: [
      { name: 'Ancestral Dracônico', description: 'Você tem ancestral dracônico com tipo de dano específico.' },
      { name: 'Sopro Dracônico', description: 'Sopro de energia que causa dano a criaturas na área.' }
    ],
    subraces: []
  },
  gnome: {
    id: 'gnome',
    name: 'Gnomo',
    nameEn: 'Gnome',
    description: 'Curiosos e inventivos, os gnomos possuem exuberante vitalidade e amor pela vida.',
    traits: ['Visão no escuro 60 pés', 'Esperteza Gnômica'],
    abilityScoreIncrease: { int: 2 },
    speed: 25,
    size: 'Small',
    languages: ['Comum', 'Gnômico'],
    features: [
      { name: 'Esperteza Gnômica', description: 'Vantagem em testes de resistência contra magia de Int, Sab e Car.' }
    ],
    subraces: [
      {
        id: 'forest-gnome',
        name: 'Gnomo da Floresta',
        abilityScoreIncrease: { dex: 1 },
        features: [{ name: 'Ilusionista Natural', description: 'Você conhece o truque Ilusão Menor.' }]
      },
      {
        id: 'rock-gnome',
        name: 'Gnomo das Rochas',
        abilityScoreIncrease: { con: 1 },
        features: [{ name: 'Conhecimento de Engenhocas', description: 'Proficiência com ferramentas de artesão.' }]
      }
    ]
  },
  halfElf: {
    id: 'half-elf',
    name: 'Meio-Elfo',
    nameEn: 'Half-Elf',
    description: 'Vivendo entre dois mundos, os meio-elfos possuem o melhor da humanidade e elfos.',
    traits: ['Visão no escuro 60 pés', 'Ancestral Feérico', 'Versatilidade de Perícias'],
    abilityScoreIncrease: { cha: 2 },
    abilityScoreChoices: 2,
    speed: 30,
    size: 'Medium',
    languages: ['Comum', 'Élfico'],
    features: [
      { name: 'Ancestral Feérico', description: 'Vantagem em testes de resistência contra ser enfeitiçado.' },
      { name: 'Versatilidade de Perícias', description: 'Proficiência em 2 perícias de sua escolha.' }
    ],
    subraces: []
  },
  halfOrc: {
    id: 'half-orc',
    name: 'Meio-Orc',
    nameEn: 'Half-Orc',
    description: 'Dotados de força impressionante, os meio-orcs são guerreiros formidáveis.',
    traits: ['Visão no escuro 60 pés', 'Ameaçador', 'Resistência Implacável', 'Ataques Selvagens'],
    abilityScoreIncrease: { str: 2, con: 1 },
    speed: 30,
    size: 'Medium',
    languages: ['Comum', 'Orc'],
    features: [
      { name: 'Ameaçador', description: 'Proficiência na perícia Intimidação.' },
      { name: 'Resistência Implacável', description: 'Quando reduzido a 0 PV (não por morte instantânea), cai para 1 PV uma vez por descanso longo.' },
      { name: 'Ataques Selvagens', description: 'Crítico com arma corpo a corpo: role um dado de dano adicional.' }
    ],
    subraces: []
  },
  tiefling: {
    id: 'tiefling',
    name: 'Tiefling',
    nameEn: 'Tiefling',
    description: 'Com sangue infernal em suas veias, os tieflings carregam o peso de um legado sombrio.',
    traits: ['Visão no escuro 60 pés', 'Resistência Infernal', 'Ancestral Infernal'],
    abilityScoreIncrease: { int: 1, cha: 2 },
    speed: 30,
    size: 'Medium',
    languages: ['Comum', 'Infernal'],
    features: [
      { name: 'Resistência Infernal', description: 'Resistência a dano de fogo.' },
      { name: 'Ancestral Infernal', description: 'Você conhece o truque Taumaturgia. No 3º nível, lança Chamas Infernais. No 5º nível, lança Escuridão.' }
    ],
    subraces: []
  }
} as const

export type RaceId = keyof typeof RACES
