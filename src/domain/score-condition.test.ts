import { expect, test } from 'vitest'
import {
  meetsScoreCondition,
  parseScoreCondition,
} from '@/domain/score-condition'

test.each([
  ['score:>=7.0', [7, 7.1]],
  ['score:>7', [7.1]],
  ['score:<=7.0', [6.9, 7]],
  ['score:<7', [6.9]],
  ['score:7.0', [7]],
  ['SCORE:>=7', [7, 7.1]],
])('「%s」は、6.9、7.0、7.1のうち %j に当てはまる', (term, expected) => {
  const condition = parseScoreCondition(term)
  if (!condition) {
    throw new Error('点数の条件として読めなかった')
  }

  expect(
    [6.9, 7, 7.1].filter((score) => meetsScoreCondition(score, condition)),
  ).toEqual(expected)
})

test.each([
  'score:',
  'score:高い',
  'score:>=',
  'score:=>7',
  'score:7点',
  '7.0',
])('「%s」は、点数の条件ではない', (term) => {
  expect(parseScoreCondition(term)).toBeNull()
})
