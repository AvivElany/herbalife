import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { today, WEIGHT_LIMITS } from '../../shared/progress.ts'
import * as orders from '../services/orders.ts'
import * as progress from '../services/progress.ts'
import { cartItems } from './schemas.ts'

const kg = z.number().min(WEIGHT_LIMITS.min).max(WEIGHT_LIMITS.max)
const date = z.iso.date().refine((d) => d >= '2000-01-01' && d <= today())

const orderBody = z.strictObject({ items: cartItems })
const remindersBody = z.strictObject({ enabled: z.boolean() })
const weightBody = z.strictObject({ date, kg, consent: z.boolean().optional() })
const goalBody = z.strictObject({ goal: kg.nullable(), consent: z.boolean().optional() })

// ההרשאות נבדקות בתוך ה-services
export function customerRouter() {
  const router = express.Router()
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false })

  router.post('/orders', limiter, async (req, res) => {
    await orders.createOrder(req.user ?? null, orderBody.parse(req.body).items)
    res.status(204).end()
  })

  router.delete('/orders/:id', async (req, res) => {
    await orders.removeOrder(req.user ?? null, String(req.params.id))
    res.status(204).end()
  })

  router.put('/reminders', async (req, res) => {
    await orders.setReminders(req.user ?? null, remindersBody.parse(req.body).enabled)
    res.status(204).end()
  })

  router.put('/weights', async (req, res) => {
    const { consent, ...entry } = weightBody.parse(req.body)
    await progress.saveWeight(req.user ?? null, entry, consent)
    res.status(204).end()
  })

  router.put('/weight-goal', async (req, res) => {
    const { goal, consent } = goalBody.parse(req.body)
    await progress.setGoal(req.user ?? null, goal, consent)
    res.status(204).end()
  })

  router.delete('/weights/:date', async (req, res) => {
    await progress.removeWeight(req.user ?? null, date.parse(req.params.date))
    res.status(204).end()
  })

  router.delete('/weights', async (req, res) => {
    await progress.removeProgress(req.user ?? null)
    res.status(204).end()
  })

  return router
}
