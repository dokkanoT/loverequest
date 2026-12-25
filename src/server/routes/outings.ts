import { Hono } from 'hono'
import { listOutings } from '@/server/services/outing-service'
import type { OwnerEnv } from '../middleware/require-owner'

export const outing = new Hono<OwnerEnv>().get('/', async (c) => {
  const outings = await listOutings(c.get('userId'))

  return c.json({ outings }, 200)
})
