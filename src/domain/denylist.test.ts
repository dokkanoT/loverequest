import { expect, test } from 'vitest'
import { findDeniedWords } from '@/domain/denylist'

function createStop(changes: object = {}) {
  return { place: 'タイ料理の店', activity: null, memo: null, ...changes }
}

test.each([
  ['場所', { place: 'パクチー専門店' }, 'パクチー専門店'],
  ['すること', { activity: 'パクチー鍋を食べる' }, 'タイ料理の店'],
  ['メモ', { memo: 'パクチー抜きにできるか聞く' }, 'タイ料理の店'],
])('%sに苦手な言葉があれば、場所と一緒に返す', (_, changes, place) => {
  expect(findDeniedWords([createStop(changes)], ['パクチー'])).toEqual([
    { word: 'パクチー', places: [place] },
  ])
})

test.each([
  ['半角のカナ', 'ﾊﾟｸﾁｰ', 'パクチー'],
  ['大文字と小文字', 'Live House', 'live house'],
])('%sの違いは、同じ言葉とみなす', (_, memo, word) => {
  expect(findDeniedWords([createStop({ memo })], [word])).toHaveLength(1)
})

test('言葉ごとに、当てはまる場所をまとめる。当てはまらない言葉は返さない', () => {
  const stops = [
    createStop({ memo: 'パクチー抜き' }),
    createStop({ place: '砂浜' }),
    createStop({ place: '屋台', activity: 'パクチーと炭酸' }),
  ]

  expect(findDeniedWords(stops, ['炭酸', '人混み', 'パクチー'])).toEqual([
    { word: '炭酸', places: ['屋台'] },
    { word: 'パクチー', places: ['タイ料理の店', '屋台'] },
  ])
})

test('同じ言葉が2回登録されていても、1回だけ返す', () => {
  const stops = [createStop({ memo: 'パクチー抜き' })]

  expect(findDeniedWords(stops, ['パクチー', 'パクチー'])).toHaveLength(1)
})

test('推測はしない。カレーにパクチーが入ることは知らせない', () => {
  expect(
    findDeniedWords([createStop({ place: 'カレー' })], ['パクチー']),
  ).toEqual([])
})
