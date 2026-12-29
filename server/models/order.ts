import mongoose from 'mongoose'
import type { OrderItem } from '../../shared/orders.ts'

/** הזמנה שנשלחה לווטסאפ. לא אישור תשלום */
export interface OrderDoc {
  userId: string
  items: OrderItem[]
  shipping: number
  total: number
  createdAt: Date
}

const schema = new mongoose.Schema<OrderDoc>(
  {
    userId: { type: String, required: true, index: true },
    items: [{ _id: false, productId: String, flavor: String, name: String, category: String, qty: Number, unitPrice: Number }],
    shipping: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
)

export const Order: mongoose.Model<OrderDoc> = mongoose.models.Order ?? mongoose.model<OrderDoc>('Order', schema)
