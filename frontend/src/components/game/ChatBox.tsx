'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Dice5 } from 'lucide-react'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/auth'
import { useSessionStore } from '@/store/session'

interface ChatBoxProps {
  sessionId: string
  socket: Socket | null
}

export function ChatBox({ sessionId, socket }: ChatBoxProps) {
  const [input, setInput] = useState('')
  const [diceFormula, setDiceFormula] = useState('')
  const [showDiceInput, setShowDiceInput] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const { user } = useAuthStore()
  const { messages, addMessage, addDiceRoll } = useSessionStore()

  useEffect(() => {
    if (!socket) return

    socket.on('chat-history', (history: unknown[]) => {
      useSessionStore.getState().setHistory(history as Parameters<typeof addMessage>[0][])
    })

    socket.on('new-message', (msg: Parameters<typeof addMessage>[0]) => addMessage(msg))
    socket.on('dice-result', (roll: Parameters<typeof addDiceRoll>[0]) => addDiceRoll(roll))
    socket.on('user-joined', ({ userId }: { userId: string }) => {
      useSessionStore.getState().addUser(userId)
    })
    socket.on('user-left', ({ userId }: { userId: string }) => {
      useSessionStore.getState().removeUser(userId)
    })

    return () => {
      socket.off('chat-history')
      socket.off('new-message')
      socket.off('dice-result')
      socket.off('user-joined')
      socket.off('user-left')
    }
  }, [socket, addMessage, addDiceRoll])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || !socket) return
    socket.emit('send-message', { sessionId, content: input.trim(), type: 'chat' })
    setInput('')
  }

  function rollDice(e: React.FormEvent) {
    e.preventDefault()
    if (!diceFormula.trim() || !socket) return
    socket.emit('roll-dice', { sessionId, formula: diceFormula.trim(), label: 'Rolagem' })
    setDiceFormula('')
    setShowDiceInput(false)
  }

  return (
    <div className="flex flex-col h-full dnd-panel">
      <div className="p-3 border-b border-dnd-gold/20">
        <h4 className="font-cinzel text-sm text-dnd-gold">Chat da Sessão</h4>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-center font-merriweather text-xs text-dnd-parchment/30 pt-4">
            O silêncio antes da aventura...
          </p>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg._id} msg={msg} currentUserId={user?.id} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Dice input */}
      {showDiceInput && (
        <form onSubmit={rollDice} className="px-3 py-2 border-t border-dnd-gold/10 flex gap-2">
          <input
            autoFocus
            value={diceFormula}
            onChange={e => setDiceFormula(e.target.value)}
            placeholder="Ex: 2d6+3, 1d20"
            className="input-dnd text-sm flex-1"
          />
          <button type="submit" className="btn-dnd-primary px-3 py-1.5 text-xs">🎲</button>
        </form>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="p-3 border-t border-dnd-gold/20 flex gap-2">
        <button
          type="button"
          onClick={() => setShowDiceInput(!showDiceInput)}
          className={`p-2 rounded border transition-colors ${showDiceInput ? 'border-dnd-magic-purple/50 text-dnd-magic-purple' : 'border-dnd-stone/30 text-dnd-parchment/40 hover:border-dnd-gold/40'}`}
          title="Rolar dados"
        >
          🎲
        </button>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Diga algo..."
          className="input-dnd text-sm flex-1"
          maxLength={500}
        />
        <button type="submit" disabled={!input.trim()} className="btn-dnd-primary px-3 py-2">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}

function MessageBubble({ msg, currentUserId }: { msg: { _id: string; userId: string; content: string; type: string; createdAt: string }; currentUserId?: string }) {
  const isOwn = msg.userId === currentUserId
  const time = new Date(msg.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  if (msg.type === 'system') {
    return (
      <div className="chat-bubble system text-center">
        <span className="font-merriweather text-xs italic">{msg.content}</span>
      </div>
    )
  }

  if (msg.type === 'dice') {
    return (
      <div className="chat-bubble dice">
        <span className="font-cinzel text-dnd-magic-purple text-xs">🎲 {msg.content}</span>
      </div>
    )
  }

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
      <div className={`chat-bubble ${isOwn ? 'own' : 'other'}`}>
        <p className="font-merriweather text-sm leading-relaxed">{msg.content}</p>
      </div>
      <span className="font-merriweather text-[10px] text-dnd-parchment/30 mt-0.5 px-1">{time}</span>
    </div>
  )
}
