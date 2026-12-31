import { expect, test } from 'vitest'
import {
  calculateDvss,
  type DvssSeverity,
  type DvssValues,
  dvssItems,
  dvssLevels,
} from '@/domain/dvss'

test.each<[string, number, DvssSeverity, DvssValues]>([
  [
    'DVSS:1.0/F:H/T:H/C:H/N:H/K:H/I:N',
    10.0,
    'Critical',
    {
      fun: 'H',
      talk: 'H',
      closeness: 'H',
      nextPlan: 'H',
      discovery: 'H',
      incident: 'N',
    },
  ],
  [
    'DVSS:1.0/F:H/T:H/C:L/N:H/K:H/I:N',
    9.0,
    'Critical',
    {
      fun: 'H',
      talk: 'H',
      closeness: 'L',
      nextPlan: 'H',
      discovery: 'H',
      incident: 'N',
    },
  ],
  [
    'DVSS:1.0/F:H/T:H/C:L/N:L/K:H/I:N',
    8.3,
    'High',
    {
      fun: 'H',
      talk: 'H',
      closeness: 'L',
      nextPlan: 'L',
      discovery: 'H',
      incident: 'N',
    },
  ],
  [
    'DVSS:1.0/F:H/T:L/C:L/N:L/K:L/I:L',
    5.3,
    'Medium',
    {
      fun: 'H',
      talk: 'L',
      closeness: 'L',
      nextPlan: 'L',
      discovery: 'L',
      incident: 'L',
    },
  ],
  [
    'DVSS:1.0/F:L/T:L/C:N/N:N/K:L/I:H',
    0.8,
    'Low',
    {
      fun: 'L',
      talk: 'L',
      closeness: 'N',
      nextPlan: 'N',
      discovery: 'L',
      incident: 'H',
    },
  ],
  [
    'DVSS:1.0/F:N/T:N/C:N/N:H/K:N/I:N',
    1.5,
    'Low',
    {
      fun: 'N',
      talk: 'N',
      closeness: 'N',
      nextPlan: 'H',
      discovery: 'N',
      incident: 'N',
    },
  ],
  [
    'DVSS:1.0/F:N/T:N/C:N/N:N/K:N/I:H',
    0.0,
    'None',
    {
      fun: 'N',
      talk: 'N',
      closeness: 'N',
      nextPlan: 'N',
      discovery: 'N',
      incident: 'H',
    },
  ],
])('%s は %s点(%s)になる', (vector, score, severity, values) => {
  expect(calculateDvss(values)).toEqual({ score, severity, vector })
})

test.each(dvssItems.map((item) => item.name))(
  '%s だけが空でも、点数を出さない',
  (emptyItem) => {
    const values: DvssValues = {
      fun: 'H',
      talk: 'H',
      closeness: 'H',
      nextPlan: 'H',
      discovery: 'H',
      incident: 'N',
    }

    expect(calculateDvss({ ...values, [emptyItem]: null })).toBeNull()
  },
)

test('全729通りで、点数が0〜10の小数第1位までに収まり、段階も合う', () => {
  let count = 0

  for (const fun of dvssLevels) {
    for (const talk of dvssLevels) {
      for (const closeness of dvssLevels) {
        for (const nextPlan of dvssLevels) {
          for (const discovery of dvssLevels) {
            for (const incident of dvssLevels) {
              const result = calculateFilledDvss({
                fun,
                talk,
                closeness,
                nextPlan,
                discovery,
                incident,
              })

              expect(result.score).toBeGreaterThanOrEqual(0)
              expect(result.score).toBeLessThanOrEqual(10)
              expect(Number.isInteger(result.score * 10)).toBe(true)
              expect(result.severity).toBe(findExpectedSeverity(result.score))
              expect(result.vector).toBe(
                `DVSS:1.0/F:${fun}/T:${talk}/C:${closeness}/N:${nextPlan}/K:${discovery}/I:${incident}`,
              )
              count += 1
            }
          }
        }
      }
    }
  }

  expect(count).toBe(729)
})

function calculateFilledDvss(values: DvssValues) {
  const result = calculateDvss(values)
  if (!result) {
    throw new Error('全部の項目を選んだのに、点数が出なかった')
  }
  return result
}

function findExpectedSeverity(score: number): DvssSeverity {
  if (score === 0) return 'None'
  if (score <= 3.9) return 'Low'
  if (score <= 6.9) return 'Medium'
  if (score <= 8.9) return 'High'
  return 'Critical'
}
