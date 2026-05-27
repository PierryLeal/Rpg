import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { Server } from 'socket.io'
import { createServer } from 'http'
import mongoose from 'mongoose'
import { Redis } from 'ioredis'
import { ChatMessage } from './models/ChatMessage.js'
import { DiceRoll } from './models/DiceRoll.js'

const app = Fastify({ logger: true })
await app.register(cors, { origin: true })
await app.register(jwt, { secret: process.env.JWT_SECRET || 'fallback-secret' })

const httpServer = createServer(app.server)
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
})

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/rpg_events')

// ─── Socket.IO Events ────────────────────────────────────
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token
    if (!token) return next(new Error('Sem token'))
    const payload = app.jwt.verify(token)
    socket.data.user = payload
    next()
  } catch {
    next(new Error('Token inválido'))
  }
})

io.on('connection', (socket) => {
  const user = socket.data.user as { sub: string; username?: string }
  console.log(`User ${user.sub} connected`)

  // Join a game session room
  socket.on('join-session', async (sessionId: string) => {
    socket.join(`session:${sessionId}`)
    await redis.sadd(`session:${sessionId}:users`, user.sub)

    const history = await ChatMessage.find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    socket.emit('chat-history', history.reverse())
    socket.to(`session:${sessionId}`).emit('user-joined', { userId: user.sub })
  })

  socket.on('leave-session', async (sessionId: string) => {
    socket.leave(`session:${sessionId}`)
    await redis.srem(`session:${sessionId}:users`, user.sub)
    socket.to(`session:${sessionId}`).emit('user-left', { userId: user.sub })
  })

  // Chat messages
  socket.on('send-message', async (data: { sessionId: string; content: string; type?: string }) => {
    const message = await ChatMessage.create({
      sessionId: data.sessionId,
      userId: user.sub,
      content: data.content,
      type: data.type || 'chat',
      createdAt: new Date(),
    })
    io.to(`session:${data.sessionId}`).emit('new-message', message)
  })

  // Dice rolling
  socket.on('roll-dice', async (data: { sessionId: string; formula: string; isPrivate?: boolean; label?: string }) => {
    const result = rollDice(data.formula)
    const roll = await DiceRoll.create({
      sessionId: data.sessionId,
      userId: user.sub,
      formula: data.formula,
      result: result.total,
      breakdown: result.breakdown,
      label: data.label,
      isPrivate: data.isPrivate || false,
      createdAt: new Date(),
    })

    if (data.isPrivate) {
      socket.emit('dice-result', roll)
    } else {
      io.to(`session:${data.sessionId}`).emit('dice-result', roll)
    }
  })

  // Token movement on map
  socket.on('move-token', (data: { sessionId: string; tokenId: string; x: number; y: number }) => {
    socket.to(`session:${data.sessionId}`).emit('token-moved', data)
  })

  // Map updates (DM only)
  socket.on('update-map', (data: { sessionId: string; mapData: object }) => {
    socket.to(`session:${data.sessionId}`).emit('map-updated', data.mapData)
  })

  // Fog of war
  socket.on('reveal-fog', (data: { sessionId: string; cells: Array<{ x: number; y: number }> }) => {
    io.to(`session:${data.sessionId}`).emit('fog-revealed', data.cells)
  })

  // Initiative tracker
  socket.on('update-initiative', (data: { sessionId: string; order: object[] }) => {
    io.to(`session:${data.sessionId}`).emit('initiative-updated', data.order)
  })

  socket.on('disconnect', async () => {
    const rooms = Array.from(socket.rooms)
    for (const room of rooms) {
      if (room.startsWith('session:')) {
        const sessionId = room.replace('session:', '')
        await redis.srem(`session:${sessionId}:users`, user.sub)
        socket.to(room).emit('user-left', { userId: user.sub })
      }
    }
  })
})

// ─── Dice Roller ─────────────────────────────────────────
function rollDice(formula: string): { total: number; breakdown: object } {
  // Parses formulas like "2d6+3", "1d20", "4d6k3" (keep highest 3)
  const regex = /(\d+)d(\d+)(?:k(\d+))?([+-]\d+)?/gi
  let total = 0
  const rolls: object[] = []

  let match
  while ((match = regex.exec(formula)) !== null) {
    const count = parseInt(match[1])
    const sides = parseInt(match[2])
    const keep = match[3] ? parseInt(match[3]) : null
    const modifier = match[4] ? parseInt(match[4]) : 0

    const diceRolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
    diceRolls.sort((a, b) => b - a)

    const kept = keep ? diceRolls.slice(0, keep) : diceRolls
    const subtotal = kept.reduce((s, r) => s + r, 0) + modifier

    rolls.push({ formula: match[0], rolls: diceRolls, kept, modifier, subtotal })
    total += subtotal
  }

  return { total, breakdown: rolls }
}

app.get('/health', async () => ({ status: 'ok', service: 'chat-service' }))

const port = Number(process.env.PORT) || 3005
httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Chat service running on port ${port}`)
})
