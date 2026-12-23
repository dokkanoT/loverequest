import { expect, test } from 'vitest'
import { readEnvironment } from '@/environment'

test('そろっていれば、値を返す', () => {
  const variables = { DATABASE_URL: 'postgresql://user:pass@localhost/app' }

  expect(readEnvironment(variables)).toEqual(variables)
})

test('足りなければ、名前を出して止まる', () => {
  expect(() => readEnvironment({})).toThrow('DATABASE_URL')
})

test('形が正しくないとき、エラーに値を出さない', () => {
  const readInvalid = () => readEnvironment({ DATABASE_URL: 'himitsu' })

  expect(readInvalid).toThrow('DATABASE_URL')
  expect(readInvalid).not.toThrow('himitsu')
})
