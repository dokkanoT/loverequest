import { APIError, betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getDatabase } from '@/db/client'
import { accounts, sessions, users, verifications } from '@/db/schema/auth'
import { readEnvironment } from '@/environment'

const secondsPerDay = 60 * 60 * 24

function createAuth() {
  const environment = readEnvironment()

  return betterAuth({
    baseURL: environment.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: environment.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDatabase(), {
      provider: 'pg',
      usePlural: true,
      schema: { accounts, sessions, users, verifications },
    }),
    advanced: { database: { generateId: 'uuid' } },
    emailAndPassword: { enabled: true },
    session: {
      expiresIn: 30 * secondsPerDay,
      // 使うたびに延ばす。ただし、開くたびにDBへ書かないよう、延ばすのは1日1回まで。
      updateAge: secondsPerDay,
    },
    databaseHooks: {
      user: {
        create: {
          // 登録の入口が増えても漏れないよう、画面やルートではなく、DBに入れる直前で弾く。
          before: async (user) => {
            if (user.email.toLowerCase() !== environment.OWNER_EMAIL) {
              throw new APIError('FORBIDDEN', {
                code: 'SIGN_UP_NOT_ALLOWED',
                message: 'このメールアドレスでは登録できません',
              })
            }
          },
        },
      },
    },
  })
}

let auth: ReturnType<typeof createAuth> | undefined

// importしただけでは環境変数を読まない。理由は getDatabase と同じ。
export function getAuth() {
  auth ??= createAuth()
  return auth
}
