import { expect, test } from 'vitest'
import { parseOutingSearch } from '@/domain/parse-outing-search'

test.each([
  ['is:open', ['draft'], []],
  ['is:draft', ['draft'], []],
  ['is:merged 水族館', ['merged'], ['水族館']],
  ['夕日　is:closed　海', ['closed'], ['夕日', '海']],
  ['IS:Merged is:closed', ['merged', 'closed'], []],
  ['  駅前  ', [], ['駅前']],
  ['is:unknown', [], ['is:unknown']],
])('「%s」を、状態と言葉に分ける', (search, statuses, words) => {
  expect(parseOutingSearch(search)).toEqual({
    statuses,
    scoreConditions: [],
    words,
  })
})

test('点数の条件は、いくつあっても、状態や言葉と分ける', () => {
  expect(
    parseOutingSearch('is:merged score:>=4.0 水族館 score:<7 score:高い'),
  ).toEqual({
    statuses: ['merged'],
    scoreConditions: [
      { operator: '>=', limit: 4 },
      { operator: '<', limit: 7 },
    ],
    words: ['水族館', 'score:高い'],
  })
})
