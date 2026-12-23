import { boolean, snakeCase, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { timestamps } from './timestamps.ts'

// 列の名前と型は、Better Authが決めたものに合わせている。
// idだけは画面側で作らない。Better Authが、DBで作られる前提で空のまま登録するため。
const id = uuid().primaryKey().defaultRandom()

export const users = snakeCase.table('users', {
  id,
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  ...timestamps,
})

export const sessions = snakeCase.table('sessions', {
  id,
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: text().notNull().unique(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ipAddress: text(),
  userAgent: text(),
  ...timestamps,
})

export const accounts = snakeCase.table('accounts', {
  id,
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  accountId: text().notNull(),
  providerId: text().notNull(),
  accessToken: text(),
  refreshToken: text(),
  accessTokenExpiresAt: timestamp({ withTimezone: true }),
  refreshTokenExpiresAt: timestamp({ withTimezone: true }),
  scope: text(),
  idToken: text(),
  password: text(),
  ...timestamps,
})

export const verifications = snakeCase.table('verifications', {
  id,
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ...timestamps,
})
