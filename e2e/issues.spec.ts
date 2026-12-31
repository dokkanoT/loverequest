import { expect, test } from '@playwright/test'
import { ownerStatePath } from './owner-state.ts'

test.use({ storageState: ownerStatePath })

test('デートで残した1行メモがIssuesに出て、閉じて、開き直せる', async ({
  page,
}, { project }) => {
  // スマホとパソコンの2回動くので、見分けられる名前にする。
  const title = `喫茶店(${project.name})`
  const place = `灯台(${project.name})`
  const topic = `最近見た映画(${project.name})`
  const places = page.getByRole('region', { name: '行きたい場所' })
  const topics = page.getByRole('region', { name: '話したいこと' })

  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(title)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await page.getByRole('link', { name: '記録を書く' }).click()
  for (const [kind, memo] of [
    ['行きたい', place],
    ['話したい', topic],
  ] as const) {
    await page.getByRole('button', { name: kind }).click()
    await page.getByLabel('1行メモ', { exact: true }).fill(memo)
    await page.getByRole('button', { name: 'Commit' }).click()
    await expect(
      page.getByRole('list', { name: 'コミットした1行メモ' }),
    ).toContainText(memo)
  }

  await page.getByRole('link', { name: 'Issues' }).click()
  await expect(places).toContainText(place)
  await expect(places).toContainText(`${title}で話に出た`)
  await expect(topics).toContainText(topic)

  await page.getByLabel('行きたい場所を足す').fill('書きかけ')
  await page.getByRole('button', { name: `Close: ${topic}` }).press('Enter')
  await expect(topics).not.toContainText(topic)
  // 押した行が消えても、キーボードの位置は一覧に残る。
  await expect(topics).toBeFocused()
  await page.getByRole('button', { name: /^\d+ Closed$/ }).click()
  await expect(topics).toContainText(topic)
  await expect(places).not.toContainText(place)

  await page.getByRole('button', { name: `Reopen: ${topic}` }).click()
  await page.getByRole('button', { name: /^\d+ Open$/ }).click()
  await expect(topics).toContainText(topic)
  await expect(page.getByLabel('行きたい場所を足す')).toHaveValue('書きかけ')
})

test('Issuesを足して、中身を直せる', async ({ page }, { project }) => {
  const place = `植物園(${project.name})`
  const editedPlace = `夜の植物園(${project.name})`
  const places = page.getByRole('region', { name: '行きたい場所' })

  await page.goto('/issues')
  await page.getByLabel('行きたい場所を足す').fill(place)
  await places.getByRole('button', { name: 'Add' }).click()
  await expect(places).toContainText(place)
  await expect(page.getByLabel('行きたい場所を足す')).toHaveValue('')

  await page.getByRole('button', { name: `編集: ${place}` }).click()
  await page.getByLabel(/の内容/).fill(editedPlace)
  await page.getByRole('button', { name: '保存' }).click()
  await expect(places).toContainText(editedPlace)

  await page.reload()
  await expect(places).toContainText(editedPlace)
})

test('行きたい場所をデートの流れに入れ、Mergeすると閉じる', async ({ page }, {
  project,
}) => {
  const title = `港町(${project.name})`
  const place = `朝の市場(${project.name})`
  const places = page.getByRole('region', { name: '行きたい場所' })

  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(title)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()

  await page.getByRole('link', { name: 'Issues' }).click()
  await page.getByLabel('行きたい場所を足す').fill(place)
  await places.getByRole('button', { name: 'Add' }).click()
  await page.getByRole('button', { name: `PRに入れる: ${place}` }).click()
  const outings = page.getByLabel(/どのデートに入れますか/)
  const option = outings.locator('option').filter({ hasText: title })
  await outings.selectOption(await option.getAttribute('value'))
  await page.getByRole('button', { name: '入れる', exact: true }).click()
  await expect(
    places.getByRole('listitem').filter({ hasText: place }),
  ).toContainText(`${title}に入れた`)

  await places.getByRole('link', { name: title }).click()
  await expect(page.getByText(place)).toBeVisible()
  await page.getByRole('button', { name: 'Merge pull request' }).click()
  await page.getByRole('button', { name: 'この日にちでMerge' }).click()
  await expect(
    page.getByRole('button', { name: 'Reopen pull request' }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Issues' }).click()
  await expect(places).not.toContainText(place)
  await page.getByRole('button', { name: /^\d+ Closed$/ }).click()
  await expect(
    places.getByRole('listitem').filter({ hasText: place }),
  ).toContainText(`${title}で行った`)
})
