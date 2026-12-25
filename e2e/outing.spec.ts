import { expect, test } from '@playwright/test'
import { ownerStatePath } from './owner-state.ts'

test.use({ storageState: ownerStatePath })

test('デートを作り、流れを足し、行ってきた日を入れてMergeする', async ({
  page,
}, { project }) => {
  // スマホとパソコンの2回動くので、見分けられる名前にする。
  const title = `水族館(${project.name})`

  await page.goto('/pulls')
  await page.getByRole('link', { name: 'New' }).click()
  await page.getByLabel('タイトル').fill(title)
  await page.getByLabel('日にち').fill('2099-01-01')
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()

  await page.getByRole('link', { name: '流れを編集' }).click()
  await page.getByRole('button', { name: '流れを追加' }).click()
  await page.getByLabel('場所').fill('ペンギンの前')
  await page.getByRole('button', { name: '保存' }).click()
  await expect(page.getByText('ペンギンの前')).toBeVisible()

  await page.getByRole('button', { name: 'Merge pull request' }).click()
  // 日にちがまだ先なので、行ってきた日を聞かれる。最初は今日が入っている。
  await expect(page.getByLabel('行ってきた日')).toHaveValue(
    /^\d{4}-\d{2}-\d{2}$/,
  )
  await page.getByLabel('行ってきた日').fill('2026-12-20')
  await page.getByRole('button', { name: 'この日にちでMerge' }).click()
  await expect(page.getByText('12月20日(日)')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Reopen pull request' }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Pull requests' }).first().click()
  await page.getByRole('button', { name: 'Merged' }).click()
  await expect(
    page.getByRole('listitem').filter({ hasText: title }),
  ).toContainText('review required')
})

test('中止したデートは一覧から消え、is:closed で探せる', async ({ page }, {
  project,
}) => {
  const title = `動物園(${project.name})`

  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(title)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await page.getByRole('button', { name: 'Close pull request' }).click()
  await expect(
    page.getByRole('button', { name: 'Reopen pull request' }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Pull requests' }).first().click()
  // 'Open' だけだと、前の画面の「Reopen」にも当てはまり、一覧を待たずに進んでしまう。
  await expect(page.getByRole('button', { name: /^\d+ Open$/ })).toBeVisible()
  await expect(page.getByText(title)).toBeHidden()

  await page.getByLabel('デートを検索').fill(`is:closed ${title}`)
  await page.getByLabel('デートを検索').press('Enter')
  await expect(page.getByText('1件見つかりました')).toBeVisible()
  await expect(page.getByRole('listitem')).toContainText(title)

  await page.getByRole('button', { name: '検索をやめる' }).click()
  await expect(page.getByRole('button', { name: /^\d+ Open$/ })).toBeVisible()
})
