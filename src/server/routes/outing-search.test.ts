import { eq } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingRecords } from '@/db/schema/outing-records'
import { outings } from '@/db/schema/outings'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

async function searchNumbers(search: string, Cookie: string) {
  const response = await postJson('/api/outings/search', { search }, Cookie)
  const { outings } = await response.json()
  return outings.map((outing: { number: number }) => outing.number)
}

beforeEach(deleteEverything)

test.each([
  ['状態: 計画中', 'is:open', [10, 9]],
  ['状態: 行ってきた', 'is:merged', [7, 4, 3, 1]],
  ['状態: 中止', 'is:closed', [6]],
  ['タイトル', '陶芸', [10]],
  ['場所', '川沿い', [3]],
  ['メモ', '夕日を見て', [9]],
  ['所感', '帰り道まで', [4]],
  ['言葉が2つなら、両方あるもの', '花火　川沿い', [3]],
  ['言葉が2つで、片方しかない', '花火 駅前', []],
  ['中止したデートは、状態を書かないと出ない', '動物園', []],
  ['状態と言葉', 'is:closed 動物園', [6]],
  ['点数が、書いた値以上', 'score:>=8.3', [4, 1]],
  ['点数の範囲', 'score:>0 score:<9', [3, 1]],
  ['点数と状態と言葉', 'is:merged score:>=7.0 星の話', [4]],
  ['点数があるのに、計画中だけを探す', 'is:open score:>=0', []],
  ['点数として読めなければ、ふつうの言葉', 'score:高い', []],
])('%s で探す', async (_, search, numbers) => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)

  expect(await searchNumbers(search, Cookie)).toEqual(numbers)
})

test.each(['100%', 'a_b', 'c\\d'])(
  '記号の入った「%s」も、ただの文字として探す',
  async (word) => {
    const Cookie = readCookie(await signUp(OWNER_EMAIL))
    await insertSampleData(getDatabase(), OWNER_EMAIL)
    await getDatabase()
      .update(outings)
      .set({ title: `満足度${word}` })
      .where(eq(outings.number, 9))
    await getDatabase()
      .update(outings)
      .set({ title: '満足度100点 aXb cd' })
      .where(eq(outings.number, 10))

    expect(await searchNumbers(word, Cookie)).toEqual([9])
  },
)

test('下書きの記録は、点数で探しても出ない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  await getDatabase().update(outingRecords).set({ submittedAt: null })

  expect(await searchNumbers('score:>=0', Cookie)).toEqual([])
})

test('ほかの人のデートは、見つからない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)

  expect(await searchNumbers('陶芸', Cookie)).toEqual([])
})
