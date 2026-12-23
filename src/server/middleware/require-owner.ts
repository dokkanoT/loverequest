import { createMiddleware } from 'hono/factory'
import { getAuth } from '@/server/auth'

export type OwnerEnv = { Variables: { userId: string } }

export const requireOwner = createMiddleware<OwnerEnv>(async (c, next) => {
  const { response: session, headers } = await getAuth().api.getSession({
    headers: c.req.raw.headers,
    returnHeaders: true,
  })

  if (!session) {
    return c.json(
      { error: { code: 'unauthorized', message: 'ログインしてください' } },
      401,
    )
  }

  c.set('userId', session.user.id)
  await next()

  // ログインの期限を延ばしたとき、端末のCookieも延ばす。DBだけだと、30日で必ず切れるため。
  for (const cookie of headers.getSetCookie()) {
    c.header('Set-Cookie', cookie, { append: true })
  }
})
