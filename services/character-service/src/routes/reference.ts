import type { FastifyInstance } from 'fastify'
import { RACES } from '../data/races.js'
import { CLASSES } from '../data/classes.js'

export async function referenceRoutes(app: FastifyInstance) {
  app.get('/races', async () => Object.values(RACES))
  app.get('/races/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const race = RACES[id as keyof typeof RACES]
    if (!race) return reply.status(404).send({ error: 'Raça não encontrada' })
    return race
  })

  app.get('/classes', async () => Object.values(CLASSES))
  app.get('/classes/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const cls = CLASSES[id as keyof typeof CLASSES]
    if (!cls) return reply.status(404).send({ error: 'Classe não encontrada' })
    return cls
  })
}
