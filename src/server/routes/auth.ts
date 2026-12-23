import { Hono } from 'hono'
import { getAuth } from '@/server/auth'

export const auth = new Hono().on(['GET', 'POST'], '/*', (c) =>
  getAuth().handler(c.req.raw),
)
