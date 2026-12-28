import mongoose from 'mongoose'

export async function connectDb(uri: string) {
  if (mongoose.connection.readyState === 1) return
  mongoose.set('sanitizeFilter', true)
  await mongoose.connect(uri)
}
