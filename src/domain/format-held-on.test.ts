import { afterEach, expect, test, vi } from 'vitest'
import { formatHeldOn } from '@/domain/format-held-on'

afterEach(() => {
  vi.unstubAllEnvs()
})

test.each(['Asia/Tokyo', 'America/Los_Angeles'])(
  '%s の端末でも、同じ日付になる',
  (timeZone) => {
    vi.stubEnv('TZ', timeZone)

    expect(formatHeldOn('2027-01-05')).toBe('1月5日(火)')
  },
)
