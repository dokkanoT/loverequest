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

  await page.getByRole('button', { name: `Close: ${topic}` }).click()
  await expect(topics).not.toContainText(topic)
  await page.getByRole('button', { name: /^\d+ Closed$/ }).click()
  await expect(topics).toContainText(topic)
  await expect(places).not.toContainText(place)

  await page.getByRole('button', { name: `Reopen: ${topic}` }).click()
  await page.getByRole('button', { name: /^\d+ Open$/ }).click()
  await expect(topics).toContainText(topic)
})
