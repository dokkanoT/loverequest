import { afterEach, expect, test, vi } from 'vitest'
import { readToday } from '@/shared/read-today'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

test('日本の朝でも、前の日にならない', () => {
  vi.stubEnv('TZ', 'Asia/Tokyo')
  vi.useFakeTimers({ now: new Date('2027-01-05T07:00:00+09:00') })

  expect(readToday()).toBe('2027-01-05')
})
