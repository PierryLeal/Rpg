import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { redis } from '../lib/redis.js'

const registerSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['PLAYER', 'DM']).default('PLAYER'),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body)

    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) {
      return reply.status(409).send({ error: 'Email já cadastrado' })
    }

    const passwordHash = await bcrypt.hash(body.password, 12)
    const user = await prisma.user.create({
      data: {
        username: body.username,
        email: body.email,
        passwordHash,
        role: body.role,
      },
      select: { id: true, username: true, email: true, role: true, createdAt: true },
    })

    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    const refreshToken = app.jwt.sign(
      { sub: user.id, type: 'refresh' },
      { sign: { expiresIn: '30d' } }
    )

    await redis.setex(`refresh:${user.id}`, 60 * 60 * 24 * 30, refreshToken)

    reply.setCookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 })
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })

    return reply.status(201).send({ user, token })
  })

  app.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body)

    const user = await prisma.user.findUnique({ where: { email: body.email } })
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      return reply.status(401).send({ error: 'Email ou senha inválidos' })
    }

    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    const refreshToken = app.jwt.sign(
      { sub: user.id, type: 'refresh' },
      { sign: { expiresIn: '30d' } }
    )

    await redis.setex(`refresh:${user.id}`, 60 * 60 * 24 * 30, refreshToken)

    reply.setCookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 })
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })

    return { user: { id: user.id, username: user.username, email: user.email, role: user.role }, token }
  })

  app.post('/refresh', async (request, reply) => {
    const refreshToken = request.cookies.refreshToken
    if (!refreshToken) return reply.status(401).send({ error: 'Sem refresh token' })

    try {
      const payload = app.jwt.verify<{ sub: string; type: string }>(refreshToken)
      if (payload.type !== 'refresh') throw new Error()

      const stored = await redis.get(`refresh:${payload.sub}`)
      if (stored !== refreshToken) return reply.status(401).send({ error: 'Refresh token inválido' })

      const user = await prisma.user.findUnique({ where: { id: payload.sub } })
      if (!user) return reply.status(401).send({ error: 'Usuário não encontrado' })

      const newToken = app.jwt.sign({ sub: user.id, email: user.email, role: user.role })
      const newRefreshToken = app.jwt.sign(
        { sub: user.id, type: 'refresh' },
        { sign: { expiresIn: '30d' } }
      )

      await redis.setex(`refresh:${user.id}`, 60 * 60 * 24 * 30, newRefreshToken)

      reply.setCookie('token', newToken, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 })
      reply.setCookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30,
        path: '/',
      })

      return { token: newToken, user: { id: user.id, username: user.username, email: user.email, role: user.role } }
    } catch {
      return reply.status(401).send({ error: 'Refresh token expirado' })
    }
  })

  app.post('/logout', async (request, reply) => {
    const payload = request.user as { sub: string } | undefined
    if (payload?.sub) {
      await redis.del(`refresh:${payload.sub}`)
    }
    reply.clearCookie('token')
    reply.clearCookie('refreshToken')
    return { message: 'Logout realizado' }
  })

  app.get('/me', {
    onRequest: [app.authenticate],
  }, async (request) => {
    const payload = request.user as { sub: string }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, username: true, email: true, role: true, avatar: true, createdAt: true },
    })
    return user
  })
}
