import Fastify, { type FastifyRequest, type FastifyReply } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import { authRoutes } from './routes/auth.js'
import { userRoutes } from './routes/user.js'

const app = Fastify({ logger: true })

await app.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
})

await app.register(rateLimit, { max: 100, timeWindow: '1 minute' })

await app.register(jwt, {
  secret: process.env.JWT_SECRET || 'fallback-secret',
  sign: { expiresIn: '7d' },
})

await app.register(cookie)

// Decorator usado nas rotas protegidas via onRequest: [app.authenticate]
app.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify()
  } catch (err) {
    reply.status(401).send({ error: 'Não autorizado' })
  }
})

// Hook global — popula request.user quando houver token válido
app.addHook('onRequest', async (request) => {
  try {
    const token = request.cookies.token || request.headers.authorization?.replace('Bearer ', '')
    if (token) {
      request.user = app.jwt.verify(token)
    }
  } catch {
    // sem token válido — ok, rotas decidem se auth é necessária
  }
})

await app.register(authRoutes, { prefix: '/auth' })
await app.register(userRoutes, { prefix: '/users' })

app.get('/health', async () => ({ status: 'ok', service: 'auth-service' }))

const port = Number(process.env.PORT) || 3001
await app.listen({ port, host: '0.0.0.0' })
