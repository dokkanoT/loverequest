import { expect, test } from 'vitest'
import { readDatabaseEnvironment, readEnvironment } from '@/environment'

const variables = {
  DATABASE_URL: 'postgresql://user:pass@localhost/app',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  OWNER_EMAIL: 'owner@example.com',
}

test('そろっていれば、値を返す', () => {
  expect(readEnvironment(variables)).toEqual(variables)
})

test('足りないものは、全部の名前を出して止まる', () => {
  expect(() => readEnvironment({})).toThrow(
    'DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, OWNER_EMAIL',
  )
})

test('形が正しくないとき、エラーに値を出さない', () => {
  const readInvalid = () =>
    readEnvironment({ ...variables, DATABASE_URL: 'himitsu' })

  expect(readInvalid).toThrow('DATABASE_URL')
  expect(readInvalid).not.toThrow('himitsu')
})

test('マイグレーションには、DBの接続先だけあればよい', () => {
  const { DATABASE_URL } = variables

  expect(readDatabaseEnvironment({ DATABASE_URL })).toEqual({ DATABASE_URL })
})
