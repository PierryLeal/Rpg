import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

const updateSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  avatar: z.string().url().optional(),
  bio: z.string().max(500).optional(),
})

export async function userRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, avatar: true, bio: true, role: true, createdAt: true },
    })
    if (!user) return reply.status(404).send({ error: 'Usuário não encontrado' })
    return user
  })

  app.patch('/me', async (request, reply) => {
    const payload = request.user as { sub: string }
    const body = updateSchema.parse(request.body)
    const user = await prisma.user.update({
      where: { id: payload.sub },
      data: body,
      select: { id: true, username: true, email: true, role: true, avatar: true, bio: true },
    })
    return user
  })
}
