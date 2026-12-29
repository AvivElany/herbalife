import mongoose from 'mongoose'

export interface WeightDoc {
  userId: string
  date: string
  kg: number
}

const schema = new mongoose.Schema<WeightDoc>(
  { userId: { type: String, required: true }, date: { type: String, required: true }, kg: { type: Number, required: true } },
  { versionKey: false },
)
// שקילה אחת ליום
schema.index({ userId: 1, date: 1 }, { unique: true })

export const Weight: mongoose.Model<WeightDoc> = mongoose.models.Weight ?? mongoose.model<WeightDoc>('Weight', schema)
