import mongoose from 'mongoose'
import { connectDb } from '../server/lib/db.ts'
import { seedFromEnv } from '../server/services/seed.ts'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
await connectDb(process.env.MONGODB_URI)
await seedFromEnv()
await mongoose.disconnect()
