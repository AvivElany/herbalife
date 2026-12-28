import { createRequestHandler } from '@react-router/express'
import express from 'express'
import { RouterContextProvider } from 'react-router'
import { userContext } from '../app/context.ts'
import { createApiApp } from './api/index.ts'
import { connectDb } from './lib/db.ts'
import { seedSampleData } from './services/sampleData.ts'
import { seedFromEnv } from './services/seed.ts'

await connectDb(process.env.MONGODB_URI!)
await seedFromEnv()
if (process.env.SAMPLE_DATA === 'true') await seedSampleData()

export const app = express()

// הסשן והמשתמש נטענים לפני ה-API ולפני ה-SSR
app.use(createApiApp())

app.use(
  createRequestHandler({
    build: () => import('virtual:react-router/server-build'),
    getLoadContext(req) {
      const context = new RouterContextProvider()
      context.set(userContext, req.user ?? null)
      return context
    },
  }),
)
