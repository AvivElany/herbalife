import express from 'express'
import { listAudit } from '../services/audit.ts'
import * as users from '../services/users.ts'

// ההרשאות נבדקות בתוך ה-services
export function adminRouter() {
  const router = express.Router()

  router.get('/users', async (req, res) => {
    res.json({ users: await users.listUsers(req.user ?? null) })
  })

  router.delete('/users/:id', async (req, res) => {
    await users.removeUser(req.user ?? null, req.params.id)
    res.status(204).end()
  })

  router.post('/users/:id/reset-password', async (req, res) => {
    const temporaryPassword = await users.resetPassword(req.user ?? null, req.params.id)
    res.set('Cache-Control', 'no-store').json({ temporaryPassword })
  })

  router.get('/audit-log', async (req, res) => {
    res.json({ entries: await listAudit(req.user ?? null) })
  })

  return router
}
