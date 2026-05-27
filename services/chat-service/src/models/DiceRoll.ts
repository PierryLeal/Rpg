import mongoose from 'mongoose'

const diceRollSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  formula: { type: String, required: true },
  result: { type: Number, required: true },
  breakdown: { type: mongoose.Schema.Types.Mixed },
  label: { type: String },
  isPrivate: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

export const DiceRoll = mongoose.model('DiceRoll', diceRollSchema)
