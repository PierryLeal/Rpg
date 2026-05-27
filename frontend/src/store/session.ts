import { create } from 'zustand'

interface ChatMessage {
  _id: string
  sessionId: string
  userId: string
  content: string
  type: 'chat' | 'system' | 'emote' | 'dice'
  createdAt: string
}

interface DiceRollEvent {
  _id: string
  sessionId: string
  userId: string
  formula: string
  result: number
  breakdown: unknown
  label?: string
  isPrivate: boolean
  createdAt: string
}

interface TokenPosition {
  tokenId: string
  x: number
  y: number
}

interface SessionStore {
  messages: ChatMessage[]
  diceRolls: DiceRollEvent[]
  tokens: TokenPosition[]
  fogCells: Array<{ x: number; y: number }>
  onlineUsers: string[]
  initiativeOrder: Array<{ name: string; initiative: number; isPlayer: boolean }>

  addMessage: (msg: ChatMessage) => void
  setHistory: (msgs: ChatMessage[]) => void
  addDiceRoll: (roll: DiceRollEvent) => void
  moveToken: (tokenId: string, x: number, y: number) => void
  revealFog: (cells: Array<{ x: number; y: number }>) => void
  setOnlineUsers: (users: string[]) => void
  addUser: (userId: string) => void
  removeUser: (userId: string) => void
  setInitiative: (order: Array<{ name: string; initiative: number; isPlayer: boolean }>) => void
}

export const useSessionStore = create<SessionStore>((set) => ({
  messages: [],
  diceRolls: [],
  tokens: [],
  fogCells: [],
  onlineUsers: [],
  initiativeOrder: [],

  addMessage: (msg) => set(s => ({ messages: [...s.messages, msg] })),
  setHistory: (msgs) => set({ messages: msgs }),
  addDiceRoll: (roll) => set(s => ({ diceRolls: [roll, ...s.diceRolls].slice(0, 50) })),
  moveToken: (tokenId, x, y) => set(s => ({
    tokens: s.tokens.map(t => t.tokenId === tokenId ? { ...t, x, y } : t),
  })),
  revealFog: (cells) => set(s => ({
    fogCells: [...s.fogCells, ...cells],
  })),
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  addUser: (userId) => set(s => ({ onlineUsers: [...new Set([...s.onlineUsers, userId])] })),
  removeUser: (userId) => set(s => ({ onlineUsers: s.onlineUsers.filter(u => u !== userId) })),
  setInitiative: (order) => set({ initiativeOrder: order }),
}))
