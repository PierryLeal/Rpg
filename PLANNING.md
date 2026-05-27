# DnD Platform — Planejamento Completo

> **Status Geral:** 🟢 Fase 1 + 2 + 3 Concluídas
> **Última Atualização:** 2026-05-17

---

## Visão Geral

Plataforma digital completa de RPG de mesa D&D com:
- Visão isométrica em tempo real (Pixi.js)
- Sistema de fichas de personagens D&D 5e
- Editor de mapas isométrico interativo
- Chat e rolagem de dados via WebSocket
- Painel do Mestre (DM) com bestiário e iniciativa

---

## Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 14)                 │
│  Landing │ Auth │ Dashboard │ Char Sheet │ Game Session  │
│  Map Editor │ DM Panel │ Character Wizard               │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP / WebSocket
┌────────────────────────▼────────────────────────────────┐
│              API GATEWAY (Nginx)                         │
└──┬─────────┬──────────┬────────┬────────────────────────┘
   │         │          │        │
┌──▼──┐  ┌──▼──┐  ┌────▼──┐ ┌──▼──────┐
│Auth │  │Char │  │ Chat/ │ │  Map    │
│Svc  │  │ Svc │  │ Dice  │ │  Svc   │
│3001 │  │3003 │  │ 3005  │ │  3004  │
└──┬──┘  └──┬──┘  └───────┘ └────────┘
   │         │
┌──▼─────────▼──────────────────────────────────────────┐
│  PostgreSQL │  MongoDB  │  Redis                        │
│  (fichas)   │ (eventos) │ (sessões/cache)               │
└────────────────────────────────────────────────────────┘
```

---

## Estrutura de Pastas

```
rpg-platform/
├── PLANNING.md
├── README.md
├── docker-compose.yml
├── .env.example
│
├── gateway/
│   ├── Dockerfile
│   └── nginx.conf              ✅
│
├── services/
│   ├── auth-service/           ✅
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── routes/auth.ts  (register, login, refresh, logout, me)
│   │   │   ├── routes/user.ts
│   │   │   └── lib/            (prisma, redis)
│   │   └── prisma/schema.prisma (User, Character, Campaign, Session)
│   │
│   ├── character-service/      ✅
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── data/races.ts   (9 raças completas D&D 5e)
│   │   │   ├── data/classes.ts (12 classes completas D&D 5e)
│   │   │   └── routes/         (characters CRUD, reference)
│   │
│   └── chat-service/           ✅
│       ├── src/
│       │   ├── index.ts        (Fastify + Socket.io)
│       │   └── models/         (ChatMessage, DiceRoll)
│
├── frontend/                   ✅
│   ├── next.config.ts
│   ├── tailwind.config.ts      (paleta D&D, fontes, animações)
│   ├── Dockerfile
│   └── src/
│       ├── app/
│       │   ├── layout.tsx      (Cinzel + Merriweather + globals.css)
│       │   ├── page.tsx        (Landing page com classes preview) ✅
│       │   ├── providers.tsx   (React Query + Toast)
│       │   ├── (auth)/
│       │   │   ├── login/      ✅
│       │   │   └── register/   ✅ (seleção Jogador/DM)
│       │   ├── dashboard/      ✅ (sidebar, personagens, campanhas)
│       │   ├── character/
│       │   │   ├── create/     ✅ (wizard 5 etapas)
│       │   │   └── [id]/
│       │   └── game/[id]/      ✅ (sessão em tempo real)
│       │
│       ├── components/
│       │   ├── character/
│       │   │   ├── CharacterSheet.tsx    ✅ (ficha D&D completa, 5 abas)
│       │   │   └── steps/
│       │   │       ├── StepRace.tsx      ✅ (9 raças com detalhes)
│       │   │       ├── StepClass.tsx     ✅ (12 classes)
│       │   │       ├── StepAttributes.tsx ✅ (Standard/Point-Buy/Roll)
│       │   │       ├── StepBackground.tsx ✅ (12 antecedentes + alinhamento)
│       │   │       └── StepReview.tsx    ✅
│       │   ├── map/
│       │   │   ├── IsometricMap.tsx      ✅ (Pixi.js, névoa, tokens, zoom)
│       │   │   └── MapEditor.tsx         ✅ (paleta tiles, pincel, salvar)
│       │   ├── game/
│       │   │   └── ChatBox.tsx           ✅ (chat real, dados, WebSocket)
│       │   ├── dice/
│       │   │   └── DiceRoller.tsx        ✅ (d4-d100, crítico, histórico)
│       │   └── dm/
│       │       └── DMPanel.tsx           ✅ (bestiário, iniciativa, notas)
│       │
│       ├── hooks/
│       │   └── useSocket.ts              ✅
│       ├── lib/api.ts                    ✅ (axios + interceptors)
│       └── store/
│           ├── auth.ts                   ✅ (Zustand + persist)
│           └── session.ts                ✅ (estado da sessão)
│
└── database/
    └── migrations/001_initial.sql        ✅
```

---

## Progresso por Módulo

| Módulo | Status | Progresso |
|--------|--------|-----------|
| Infraestrutura Docker | ✅ Concluído | 100% |
| API Gateway (Nginx) | ✅ Concluído | 100% |
| Auth Service | ✅ Concluído | 100% |
| Character Service (D&D 5e) | ✅ Concluído | 100% |
| Chat + Dice Service (WS) | ✅ Concluído | 100% |
| Frontend — Landing Page | ✅ Concluído | 100% |
| Frontend — Auth (Login/Register) | ✅ Concluído | 100% |
| Frontend — Dashboard | ✅ Concluído | 100% |
| Frontend — Wizard Criação Personagem | ✅ Concluído | 100% |
| Frontend — Ficha de Personagem | ✅ Concluído | 100% |
| Frontend — Editor de Mapa Isométrico | ✅ Concluído | 100% |
| Frontend — Sessão de Jogo | ✅ Concluído | 100% |
| Frontend — Painel DM | ✅ Concluído | 100% |
| Frontend — Rolagem de Dados | ✅ Concluído | 100% |
| Frontend — Chat em Tempo Real | ✅ Concluído | 100% |
| Banco de Dados (Schema + Migrations) | ✅ Concluído | 100% |
| Design System (Tailwind + Fontes) | ✅ Concluído | 100% |
| Map Service | 🟡 Pendente | 10% |
| User Service | 🟡 Pendente | 0% |
| Campaign Service | 🟡 Pendente | 0% |
| Marketplace | ⚪ Pendente | 0% |
| Kubernetes (Produção) | ⚪ Pendente | 0% |
| Upload de avatar | ⚪ Pendente | 0% |
| Exportar ficha PDF | ⚪ Pendente | 0% |
| Mobile responsive | ⚪ Pendente | 30% |

---

## Cronograma de Desenvolvimento

### ✅ Fase 1 — Fundação (CONCLUÍDA)
- [x] Arquitetura e planejamento
- [x] Docker Compose (Postgres, MongoDB, Redis, Gateway)
- [x] Auth Service (Fastify + JWT + OAuth2 Google/Discord)
- [x] Schema Prisma (User, Character, Campaign, Session)
- [x] Frontend base (Next.js 14, Tailwind, design system D&D)
- [x] Landing page com preview de classes
- [x] Páginas de Login e Registro (com seleção Jogador/DM)

### ✅ Fase 2 — Fichas de Personagem (CONCLUÍDA)
- [x] Character Service com dados D&D 5e completos
- [x] 9 raças com subraças, traços e bônus
- [x] 12 classes com habilidades por nível e subclasses
- [x] Wizard de criação (5 etapas: Raça → Classe → Atributos → História → Revisão)
- [x] Atributos: Standard Array, Point Buy, Rolar 4d6
- [x] 12 antecedentes com perícias e alinhamentos
- [x] Ficha completa (Principal, Perícias, Magias, Inventário, Biografia)
- [x] HP tracker com barra dinâmica e aplicação de dano/cura

### ✅ Fase 3 — Mapa e Sessão (CONCLUÍDA)
- [x] Mapa isométrico com Pixi.js
- [x] 10 tipos de tiles (grama, pedra, dungeon, água, etc.)
- [x] Névoa de guerra por célula (visão do DM vs jogador)
- [x] Tokens de personagens/monstros com barra de HP
- [x] Zoom (scroll) e pan (arrastar) do mapa
- [x] Chat em tempo real via Socket.io
- [x] Rolagem de dados animada (d4-d100, crítico, fumble, histórico)
- [x] Sessão de jogo com layout completo
- [x] Painel do DM (bestiário, HP de monstros, iniciativa, notas)

### 🟡 Fase 4 — Polimento e Extras (EM ANDAMENTO)
- [ ] Map Service completo com persistência
- [ ] Campaign Service (criar, convidar jogadores, sessões)
- [ ] User Service (perfil, avatar upload)
- [ ] Página de personagem individual (`/character/[id]`)
- [ ] Página de campanha (`/campaigns/[id]`)
- [ ] Bestiário completo via Open5e API
- [ ] Sistema de magias com filtros por classe/nível

### ⚪ Fase 5 — Produção (PENDENTE)
- [ ] Marketplace de módulos
- [ ] Export ficha PDF
- [ ] CI/CD (GitHub Actions)
- [ ] Kubernetes configs
- [ ] Deploy em produção

---

## Design System

### Paleta de Cores
```css
--dnd-gold:         #C9A84C  /* Dourado primário — títulos, destaques */
--dnd-gold-light:   #E8CC7A  /* Dourado claro — hover */
--dnd-dark-red:     #8B1A1A  /* Vermelho escuro — ameaças, HP */
--dnd-blood-red:    #6B0000  /* Vermelho sangue */
--dnd-parchment:    #F4E4C1  /* Bege pergaminho — texto principal */
--dnd-dark-bg:      #1A1208  /* Fundo escuro — background */
--dnd-deep-blue:    #1A2744  /* Azul profundo — detalhes */
--dnd-stone:        #4A4438  /* Pedra — bordas, separadores */
--dnd-magic-purple: #6B2FA0  /* Roxo mágico — magias, bruxo */
--dnd-nature-green: #2D5016  /* Verde natureza — druida, patrulheiro */
```

### Fontes
| Uso | Fonte |
|-----|-------|
| Títulos principais | Cinzel Decorative |
| Títulos UI | Cinzel |
| Texto / lore | Merriweather |
| Labels / UI | Inter |

### Componentes CSS Customizados
- `.dnd-panel` — painel com fundo escuro e borda dourada
- `.dnd-panel-parchment` — painel estilo pergaminho
- `.btn-dnd-primary` — botão dourado primário
- `.btn-dnd-secondary` — botão outline dourado
- `.btn-dnd-danger` — botão vermelho de perigo
- `.input-dnd` — input com tema D&D
- `.stat-box` — caixa de atributo (FOR, DES, etc.)
- `.hp-bar` / `.hp-fill` — barra de pontos de vida
- `.dice-face` — face de dado clicável
- `.spell-slot` — slot de magia
- `.chat-bubble` — balão de chat (own/other/system/dice)

---

## APIs Implementadas

### Auth Service (porta 3001)
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/register | Criar conta |
| POST | /auth/login | Login |
| POST | /auth/refresh | Renovar token |
| POST | /auth/logout | Logout |
| GET | /auth/me | Perfil do usuário |
| GET | /users/:id | Perfil público |
| PATCH | /users/me | Atualizar perfil |

### Character Service (porta 3003)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /characters | Listar meus personagens |
| POST | /characters | Criar personagem |
| GET | /characters/:id | Detalhes do personagem |
| PATCH | /characters/:id | Atualizar personagem |
| DELETE | /characters/:id | Deletar personagem |
| GET | /reference/races | Listar raças D&D |
| GET | /reference/classes | Listar classes D&D |

### Chat Service (porta 3005) — WebSocket
| Evento | Direção | Descrição |
|--------|---------|-----------|
| join-session | Client → Server | Entrar na sessão |
| leave-session | Client → Server | Sair da sessão |
| send-message | Client → Server | Enviar mensagem |
| roll-dice | Client → Server | Rolar dado |
| move-token | Client → Server | Mover token no mapa |
| update-map | Client → Server | Atualizar mapa (DM) |
| reveal-fog | Client → Server | Revelar névoa (DM) |
| new-message | Server → Client | Nova mensagem |
| dice-result | Server → Client | Resultado de dado |
| token-moved | Server → Client | Token movido |
| user-joined | Server → Client | Usuário entrou |
| user-left | Server → Client | Usuário saiu |

---

## Regras D&D 5e Implementadas

### Modificadores de Atributo
```
Valor → Modificador
1     → −5    |  10–11 → +0
2–3   → −4    |  12–13 → +1
4–5   → −3    |  14–15 → +2
6–7   → −2    |  16–17 → +3
8–9   → −1    |  18–19 → +4
              |  20–21 → +5
```

### Bônus de Proficiência
```
Nível  1– 4 → +2    Nível  9–12 → +4
Nível  5– 8 → +3    Nível 13–16 → +5
                     Nível 17–20 → +6
```

### Pontos de Vida Iniciais
```
PV = Dado de Vida + Modificador CON
Dado de Vida por classe:
  d12: Bárbaro
  d10: Guerreiro, Paladino, Patrulheiro
  d8:  Bardo, Clérigo, Druida, Monge, Ladino, Bruxo
  d6:  Feiticeiro, Mago
```

### Classe de Armadura Base
```
Sem armadura: CA = 10 + Mod. DES
Bárbaro (Defesa Natural): CA = 10 + Mod. DES + Mod. CON
Monge (Defesa Natural):   CA = 10 + Mod. DES + Mod. SAB
```

---

---

## Visão Inovadora — O que vai atrair jogadores de Mesa

> O objetivo não é ser mais um Roll20. É ser a plataforma que faz jogadores de papel e caneta dizer *"finalmente faz sentido jogar online"*.

### O Problema com os Concorrentes

| Plataforma | Pontos Fracos |
|-----------|--------------|
| **Roll20** | Interface datada, UX frustrante, mapa 2D chato, sem IA |
| **Foundry VTT** | Caro, complexo demais para novatos, requer hospedagem própria |
| **D&D Beyond** | Fichas ótimas, mas sem mapa/sessão integrada |
| **Owlbear Rodeo** | Mapa bonito, mas sem fichas, sem campanha, sem IA |

**Nossa vantagem:** tudo integrado, isométrico, moderno, com IA que entende D&D 5e.

---

### Fase 6 — IA Integrada (Prioridade Alta)

#### 6.1 Geração de Mapa por Prompt
```
DM digita: "Dungeon de pedra, 3 salas, um lago no centro, 
            saída bloqueada por parede de fogo"
→ IA gera o mapa isométrico automaticamente
→ DM ajusta manualmente o que quiser
```
- **Stack:** Claude API (Anthropic) ou OpenAI GPT-4o
- **Endpoint:** `POST /api/ai/generate-map` com prompt → retorna `MapCell[][]`
- **Custo:** ~$0.02 por geração, cobrar por créditos

#### 6.2 Mestre IA (DM Assistente)
O Mestre humano pode ativar um assistente que:
- Sugere reações de NPCs baseado no histórico da sessão
- Calcula CR da encontro automaticamente (soma CR dos monstros vs nível médio do grupo)
- Gera falas de NPCs com personalidade definida ("o taverneiro é rude e desconfiado")
- Narra eventos automaticamente no chat: *"O Goblin rola 3 em Percepção — ele não notou vocês"*

#### 6.3 Gerador de Encontros Balanceados
```
Jogadores: 4 personagens, nível 5
Dificuldade desejada: Difícil
Terreno: Floresta

→ IA sugere: 2 Ogros + 4 Goblins + 1 Xamã Goblin
→ XP total: 2.800 (Difícil para nível 5) ✓
→ Táticas: "Os Goblins flanqueiam enquanto os Ogros avançam"
```

#### 6.4 Resumo de Sessão com IA
- Ao fim da sessão, IA gera um resumo narrativo em estilo de crônica medieval
- Exportável como PDF ou publicável na página da campanha
- Rastreia: batalhas vencidas, NPCs conhecidos, locais visitados, itens encontrados

#### 6.5 Gerador de NPCs
```
DM digita: "Elfo sábio, ex-aventureiro, esconde algo"
→ Nome: Aerindel Nightwhisper
→ Traços: Fala em metáforas, toca sua cicatriz quando nervoso
→ Motivação: Quer recuperar um tomo perdido na Torre Sombria
→ Segredo: Foi ele quem libertou o Lich acidentalmente
→ Stats: Nível 7 Mago (se necessário combate)
```

---

### Fase 7 — Recursos que Mudam o Jogo

#### 7.1 Névoa de Guerra Dinâmica por Jogador
- Cada jogador vê **apenas o que seu personagem pode ver** (linha de visão isométrica)
- Visão noturna de Elfos e Anões funciona automaticamente
- Tochas e Luz Mágica expandem o raio de visão em tempo real
- O DM vê tudo; cada jogador vê sua visão individual

**Como implementar:**
- Raycasting simplificado no servidor para calcular visibilidade por personagem
- WebSocket envia `fog_state` personalizado por `socketId`
- Frontend renderiza névoa com base no estado recebido do servidor

#### 7.2 Iluminação Dinâmica
- Tocha = raio 6 tiles, sombras reais nas paredes de Dungeon
- Feitiço *Luz* = raio 4 tiles de luz vívida + 4 tiles de penumbra
- *Escuridão Mágica* bloqueia mesmo darkvision
- Visualmente: gradiente radial sobre o Pixi.js layer de fog

#### 7.3 Combat Tracker em Tempo Real
```
┌─ Iniciativa ─────────────────────────┐
│ 22 │ 🐉 Dragão (178 PV / 178 PV)     │ ◄ TURNO ATUAL
│ 18 │ ⚔️  Thorin (45 PV / 52 PV)      │
│ 15 │ 🎭 Mago Zephyr (28 PV / 36 PV)  │
│ 12 │ 👹 Orc Líder (0 PV / 30 PV) ✝   │
│ 10 │ 👹 Orc #2 (8 PV / 15 PV)        │
└──────────────────────────────────────┘
```
- DM rola iniciativa ou define manualmente
- Cada jogador vê o tracker em tempo real
- HP atualiza via WebSocket ao aplicar dano
- Condições: envenenado, paralisado, invisível — com ícones
- Botão "Próximo Turno" avança automaticamente

#### 7.4 Rolagem de Dados com Física
- Dados 3D rolando animados no centro da tela (Three.js ou CSS 3D)
- Todos veem a animação simultaneamente via WebSocket
- Resultado narrado automaticamente: *"Crítico! Você causou 24 de dano!"*
- Histórico de rolagens persistido por sessão

#### 7.5 Mapa Infinito por Chunks
- Mapa dividido em zonas de 20×20 tiles
- Apenas zonas visíveis na tela são carregadas (lazy loading)
- Zones persistidas no Map Service (MongoDB)
- DM pode preparar dungeon enorme sem afetar performance

**Arquitetura:**
```
MapChunk { x: 0, y: 0, cells: MapCell[][], sessionId: string }
→ Carrega chunk ao se aproximar da borda
→ Descarta chunk ao sair do viewport (> 2 zonas de distância)
```

#### 7.6 Sistema de Campanhas Completo
```
Campanha: "A Maldição de Strahd"
├── Sessão 1: Chegada em Barovia (13/05/2026) — 3h12min
├── Sessão 2: A Taverna do Lobo (17/05/2026) — 2h45min
├── Sessão 3: Castelo Ravenloft — PRÓXIMA
│
├── Mapas: Vila de Barovia, Floresta, Ravenloft (3/12 criados)
├── NPCs: Strahd, Ireena, Ismark, Van Richten (4 ativos)
├── Notas do DM: [privadas]
└── Diário da Aventura: [visível aos jogadores]
```

#### 7.7 Fichas de Personagem ao Vivo na Sessão
- Jogador abre sessão → sua ficha sincroniza HP, condições e spell slots em tempo real
- DM aplica dano → HP da ficha atualiza instantaneamente para o jogador
- Feitiços usados → slots marcados automaticamente
- Sem precisar sair da sessão para editar a ficha

---

### Fase 8 — Marketplace e Comunidade

#### 8.1 Marketplace de Módulos
- Criadores publicam aventuras completas: mapas + NPCs + loot + história
- Preço: gratuito ou pago (plataforma fica com 20%)
- One-click import: importa todos os mapas e NPCs de uma aventura
- Exemplos: *"A Mina dos Kobolds — $2.99"*, *"Starter Pack Grátis"*

#### 8.2 Biblioteca de Mapas da Comunidade
- DMs publicam mapas individuais (gratuitos ou pagos)
- Tags: `dungeon`, `floresta`, `cidade`, `caverna`, `barco`
- Rating e comentários da comunidade
- Clone com um clique para editar

#### 8.3 Bestiário Colaborativo
- Base de dados de monstros D&D 5e (via Open5e API)
- DMs adicionam variantes customizadas
- Botão "Adicionar ao Mapa" diretamente do bestiário

---

### Roadmap Técnico de Inovação

```
2026 Q2 (Agora)
├── ✅ Editor de Mapa Isométrico
├── ✅ Fichas D&D 5e completas
├── ✅ Chat + Dados via WebSocket
├── 🔄 Map Service (persistência no backend)
└── 🔄 Campaign Service

2026 Q3
├── Combat Tracker em tempo real
├── Névoa de Guerra por jogador
├── IA: Geração de encontros balanceados
├── Fichas ao vivo na sessão
└── Mapa infinito por chunks

2026 Q4
├── IA: Geração de mapa por prompt
├── IA: Mestre Assistente (NPCs, narração)
├── Iluminação dinâmica
├── Dados 3D animados
└── Resumo de sessão com IA

2027 Q1
├── Marketplace de módulos
├── Biblioteca de mapas da comunidade
├── App mobile (React Native)
├── Export PDF de fichas e resumos
└── Bestiário colaborativo
```

---

### O Pitch para Jogadores de Mesa

> **"Você já joga D&D com papel e dado. Agora imagine isso:"**
>
> - Seu Mestre digita *"floresta densa com lago e ruína"* e o mapa aparece em 3 segundos
> - Você vê **apenas o que seu personagem consegue enxergar** — névoa real, tochas reais
> - Os dados rolam em 3D na tela de todo mundo ao mesmo tempo
> - Ao fim da sessão, uma crônica épica da aventura é gerada automaticamente
> - Tudo isso no navegador. Sem instalar nada. Gratuito para começar.
>
> **Não é Roll20. É D&D do jeito que sempre deveria ter sido.**

---

*Arquivo atualizado automaticamente conforme o desenvolvimento avança.*
