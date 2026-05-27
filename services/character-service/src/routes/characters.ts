import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { getAbilityModifier, getProficiencyBonus } from '../data/classes.js'

const createCharacterSchema = z.object({
  name: z.string().min(1).max(50),
  race: z.string(),
  class: z.string(),
  subclass: z.string().optional(),
  background: z.string(),
  alignment: z.string().optional(),
  strength: z.number().min(1).max(30).default(10),
  dexterity: z.number().min(1).max(30).default(10),
  constitution: z.number().min(1).max(30).default(10),
  intelligence: z.number().min(1).max(30).default(10),
  wisdom: z.number().min(1).max(30).default(10),
  charisma: z.number().min(1).max(30).default(10),
  backstory: z.string().optional(),
  personalityTraits: z.string().optional(),
  ideals: z.string().optional(),
  bonds: z.string().optional(),
  flaws: z.string().optional(),
})

function calculateHitPoints(classId: string, level: number, conMod: number): number {
  const hitDice: Record<string, number> = {
    barbarian: 12, fighter: 10, paladin: 10, ranger: 10,
    bard: 8, cleric: 8, druid: 8, monk: 8, rogue: 8, warlock: 8,
    sorcerer: 6, wizard: 6,
  }
  const hd = hitDice[classId] || 8
  return hd + conMod + (level - 1) * (Math.floor(hd / 2) + 1 + conMod)
}

export async function characterRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  app.get('/', async (request) => {
    const payload = request.user as { sub: string }
    return prisma.character.findMany({
      where: { userId: payload.sub },
      select: {
        id: true, name: true, race: true, class: true, level: true,
        hitPoints: true, maxHitPoints: true, avatar: true, isAlive: true,
        createdAt: true,
      },
    })
  })

  app.post('/', async (request, reply) => {
    const payload = request.user as { sub: string }
    const body = createCharacterSchema.parse(request.body)

    const conMod = getAbilityModifier(body.constitution)
    const dexMod = getAbilityModifier(body.dexterity)
    const maxHp = calculateHitPoints(body.class, 1, conMod)
    const profBonus = getProficiencyBonus(1)

    const savingThrows = {
      str: false, dex: false, con: false, int: false, wis: false, cha: false,
    }
    const skills = {
      acrobatics: false, animalHandling: false, arcana: false, athletics: false,
      deception: false, history: false, insight: false, intimidation: false,
      investigation: false, medicine: false, nature: false, perception: false,
      performance: false, persuasion: false, religion: false, sleightOfHand: false,
      stealth: false, survival: false,
    }

    const character = await prisma.character.create({
      data: {
        userId: payload.sub,
        name: body.name,
        race: body.race,
        class: body.class,
        subclass: body.subclass,
        background: body.background,
        alignment: body.alignment,
        strength: body.strength,
        dexterity: body.dexterity,
        constitution: body.constitution,
        intelligence: body.intelligence,
        wisdom: body.wisdom,
        charisma: body.charisma,
        hitPoints: maxHp,
        maxHitPoints: maxHp,
        armorClass: 10 + dexMod,
        initiative: dexMod,
        hitDice: `1d${calculateHitDie(body.class)}`,
        savingThrows,
        skills,
        backstory: body.backstory,
        personalityTraits: body.personalityTraits,
        ideals: body.ideals,
        bonds: body.bonds,
        flaws: body.flaws,
      },
    })

    return reply.status(201).send(character)
  })

  app.get('/:id', async (request, reply) => {
    const payload = request.user as { sub: string }
    const { id } = request.params as { id: string }
    const character = await prisma.character.findFirst({
      where: { id, userId: payload.sub },
    })
    if (!character) return reply.status(404).send({ error: 'Personagem não encontrado' })
    return character
  })

  app.patch('/:id', async (request, reply) => {
    const payload = request.user as { sub: string }
    const { id } = request.params as { id: string }
    const existing = await prisma.character.findFirst({ where: { id, userId: payload.sub } })
    if (!existing) return reply.status(404).send({ error: 'Personagem não encontrado' })

    const character = await prisma.character.update({
      where: { id },
      data: request.body as object,
    })
    return character
  })

  app.delete('/:id', async (request, reply) => {
    const payload = request.user as { sub: string }
    const { id } = request.params as { id: string }
    const existing = await prisma.character.findFirst({ where: { id, userId: payload.sub } })
    if (!existing) return reply.status(404).send({ error: 'Personagem não encontrado' })

    await prisma.character.delete({ where: { id } })
    return reply.status(204).send()
  })
}

function calculateHitDie(classId: string): number {
  const hitDice: Record<string, number> = {
    barbarian: 12, fighter: 10, paladin: 10, ranger: 10,
    bard: 8, cleric: 8, druid: 8, monk: 8, rogue: 8, warlock: 8,
    sorcerer: 6, wizard: 6,
  }
  return hitDice[classId] || 8
}
