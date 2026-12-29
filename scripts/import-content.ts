import { readFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { connectDb } from '../server/lib/db.ts'
import { importArticles, importRecommendations } from '../server/services/importContent.ts'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
const read = async (name: string): Promise<unknown> =>
  JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))

await connectDb(process.env.MONGODB_URI)
try {
  for (const [name, run] of [['articles', importArticles], ['recommendations', importRecommendations]] as const) {
    const { created, updated } = await run(await read(name))
    console.log(`Imported ${name}: ${created} created, ${updated} updated`)
  }
} finally {
  await mongoose.disconnect()
}
