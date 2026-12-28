import compression from 'compression'
import express from 'express'
import morgan from 'morgan'

try {
  process.loadEnvFile()
} catch {
  // אין קובץ .env: משתמשים במשתני הסביבה הקיימים
}

const DEVELOPMENT = process.env.NODE_ENV === 'development'
const PORT = Number.parseInt(process.env.PORT || '3000', 10)

if (!process.env.MONGODB_URI) {
  if (!DEVELOPMENT) throw new Error('MONGODB_URI is required')
  const { MongoMemoryReplSet } = await import('mongodb-memory-server')
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  process.env.MONGODB_URI = replSet.getUri('herbalife')
  process.env.SAMPLE_DATA ||= 'true'
  console.log('MONGODB_URI is not set: using an in-memory database. Data is lost on restart.')
}

const app = express()
app.disable('x-powered-by')
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))
app.use(compression())
// גרסת בדיקה לא נכנסת למנועי חיפוש עד שמגדירים ALLOW_INDEXING=true
if (process.env.ALLOW_INDEXING !== 'true') {
  app.use((_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow')
    next()
  })
}

if (DEVELOPMENT) {
  const vite = await import('vite')
  const viteDevServer = await vite.createServer({ server: { middlewareMode: true } })
  app.use(viteDevServer.middlewares)
  app.use(async (req, res, next) => {
    try {
      const source = await viteDevServer.ssrLoadModule('./server/app.ts')
      return await source.app(req, res, next)
    } catch (error) {
      if (error instanceof Error) viteDevServer.ssrFixStacktrace(error)
      next(error)
    }
  })
} else {
  app.use('/assets', express.static('build/client/assets', { immutable: true, maxAge: '1y' }))
  app.use(morgan('tiny'))
  app.use(express.static('build/client', { maxAge: '1h' }))
  app.use(await import('./build/server/index.js').then((mod) => mod.app))
}

app.listen(PORT, (error) => {
  if (error) {
    console.error(
      error.code === 'EADDRINUSE'
        ? `Port ${PORT} is already in use. Another server is probably still running: stop it (Ctrl+C) and try again.`
        : error,
    )
    process.exit(1)
  }
  console.log(`Server is running on http://localhost:${PORT}`)
})
