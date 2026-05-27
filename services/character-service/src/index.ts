import Fastify, { type FastifyRequest, type FastifyReply } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { characterRoutes } from './routes/characters.js'
import { referenceRoutes } from './routes/reference.js'

const app = Fastify({ logger: true })

await app.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
})
await app.register(jwt, { secret: process.env.JWT_SECRET || 'fallback-secret' })

app.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify()
  } catch {
    reply.status(401).send({ error: 'Não autorizado' })
  }
})

await app.register(characterRoutes, { prefix: '/characters' })
await app.register(referenceRoutes, { prefix: '/reference' })

app.get('/health', async () => ({ status: 'ok', service: 'character-service' }))

const port = Number(process.env.PORT) || 3003
await app.listen({ port, host: '0.0.0.0' })
