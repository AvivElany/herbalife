import { readFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { connectDb } from '../server/lib/db.ts'
import { importProducts } from '../server/services/importProducts.ts'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
const file = process.argv[2] ?? new URL('../data/products-priced.json', import.meta.url)
const data: unknown = JSON.parse(await readFile(file, 'utf8'))

await connectDb(process.env.MONGODB_URI)
try {
  const { created, updated } = await importProducts(data)
  console.log(`Imported products: ${created} created, ${updated} updated`)
} finally {
  await mongoose.disconnect()
}
