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
  expect(parseOutingSearch(search)).toEqual({ statuses, words })
})
