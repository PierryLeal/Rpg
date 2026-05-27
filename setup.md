# Como rodar o projeto

## 1. Subir os bancos de dados + microsserviços

```bash
# Na pasta raiz do projeto
docker compose up -d
```

Isso vai subir:
- PostgreSQL na porta **5436** (acesse com DBeaver/psql: localhost:5436)
- MongoDB na porta 27017
- Redis na porta 6379
- Auth Service na porta 3001
- Character Service na porta 3003
- Chat Service na porta 3005
- Gateway (Nginx) na porta **8080**

## 2. Criar as tabelas no Postgres (Prisma)

```bash
# Aguarde o postgres estar saudável (~20s) e então rode:
docker compose exec auth-service npx prisma migrate dev --name init
```

## 3. Rodar o Frontend

O frontend roda **fora do Docker** em desenvolvimento (mais rápido):

```bash
cd frontend
npm install
npm run dev
# Acesse: http://localhost:3000
```

## 4. Verificar se está tudo funcionando

```bash
# Saúde dos containers
docker compose ps

# Testar o gateway
curl http://localhost:8080/health

# Testar auth service direto
curl http://localhost:3001/health

# Testar character service
curl http://localhost:3003/health

# Logs de um serviço específico
docker compose logs auth-service -f
```

## Portas usadas

| Serviço | Porta HOST |
|---------|-----------|
| PostgreSQL | **5436** |
| MongoDB | 27017 |
| Redis | 6379 |
| Auth Service | 3001 |
| Character Service | 3003 |
| Chat Service | 3005 |
| Gateway (Nginx) | **8080** |
| Frontend (dev) | 3000 |

## Conectar ao Postgres via DBeaver

- Host: `localhost`
- Porta: `5436`
- Banco: `rpgplatform`
- Usuário: `rpgadmin`
- Senha: `rpgsecret`

## Parar tudo

```bash
docker compose down          # para os containers
docker compose down -v       # para E apaga os dados (cuidado!)
```
