# 🐉 Taverna Digital — Plataforma D&D Online

Plataforma completa de RPG de mesa digital com visão isométrica, sistema de fichas D&D 5e, mapas em tempo real e painel do Mestre.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Pixi.js |
| Backend | Node.js, Fastify, Socket.io |
| Banco de Dados | PostgreSQL, MongoDB, Redis |
| Infraestrutura | Docker Compose, Nginx |

## Início Rápido

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Node.js 20+

### Rodar com Docker
```bash
# 1. Copiar variáveis de ambiente
cp .env.example .env

# 2. Subir todos os serviços
docker compose up -d

# 3. Rodar migrações do banco
docker compose exec auth-service npx prisma migrate dev

# 4. Acessar
# Frontend: http://localhost:3000
# API:      http://localhost/api
```

### Desenvolvimento Local (sem Docker)
```bash
# Backend - Auth Service
cd services/auth-service
npm install && npm run dev

# Backend - Character Service
cd services/character-service
npm install && npm run dev

# Backend - Chat Service
cd services/chat-service
npm install && npm run dev

# Frontend
cd frontend
npm install && npm run dev
```

## Estrutura do Projeto

```
rpg-platform/
├── frontend/          # Next.js — Interface do usuário
├── services/
│   ├── auth-service/      # Autenticação JWT + OAuth2
│   ├── character-service/ # Fichas D&D 5e
│   ├── chat-service/      # Chat + WebSockets + Dados
│   └── map-service/       # Editor de mapas isométricos
├── gateway/           # Nginx — API Gateway
├── database/          # Migrations e seeds SQL
├── k8s/               # Kubernetes (produção)
└── PLANNING.md        # Planejamento e progresso
```

## Funcionalidades Implementadas

- ✅ Autenticação (JWT + refresh token + OAuth2 Google/Discord)
- ✅ Criação de personagem (wizard 5 etapas)
- ✅ Ficha D&D 5e completa (atributos, perícias, magias, inventário)
- ✅ 9 raças e 12 classes com dados oficiais D&D 5e
- ✅ Editor de mapas isométrico (Pixi.js)
- ✅ Névoa de guerra por célula
- ✅ Tokens com barra de HP
- ✅ Chat em tempo real (WebSocket)
- ✅ Rolagem de dados (d4-d100, fórmulas, crítico/fumble)
- ✅ Painel do Mestre (bestiário, combate, iniciativa, notas)
- ✅ Sessão de jogo em tempo real
- ✅ Design D&D temático (paleta, fontes Cinzel/Merriweather)

## Roadmap

- [ ] Upload de avatar de personagem
- [ ] Marketplace de módulos
- [ ] Suporte mobile (toque)
- [ ] Exportar ficha em PDF
- [ ] Integração Open5e API (magias e itens oficiais)
- [ ] Gerador de masmorras procedurais
- [ ] Sistema de XP e nível automático

## Licença

MIT — Não afiliado à Wizards of the Coast.
