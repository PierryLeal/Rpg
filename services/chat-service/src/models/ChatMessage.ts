import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['chat', 'system', 'emote', 'dice'], default: 'chat' },
  createdAt: { type: Date, default: Date.now },
})

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)
