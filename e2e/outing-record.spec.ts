import { expect, test } from '@playwright/test'
import { ownerStatePath } from './owner-state.ts'

test.use({ storageState: ownerStatePath })

test('Mergeしたデートの記録を下書きで保存し、続きから書いて確定する', async ({
  page,
}, { project }) => {
  // スマホとパソコンの2回動くので、見分けられる名前にする。
  const title = `植物園(${project.name})`
  const listItem = page.getByRole('listitem').filter({ hasText: title })

  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(title)
  await page.getByLabel('日にち').fill('2026-12-20')
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await page.getByRole('button', { name: 'Merge pull request' }).click()
  await expect(
    page.getByRole('button', { name: 'Reopen pull request' }),
  ).toBeVisible()
  await page.getByRole('link', { name: '記録を書く' }).click()

  await page.getByRole('button', { name: '行きたい' }).click()
  await page.getByLabel('1行メモ', { exact: true }).fill('温室のカフェ')
  // Commitを忘れたまま保存しても、書きかけのメモを消さない。
  await page.getByRole('button', { name: '下書きを保存' }).click()
  await expect(
    page.getByText('先にCommitするか、消してください'),
  ).toBeInViewport()
  await page.getByRole('button', { name: 'Commit' }).click()
  await expect(
    page.getByRole('list', { name: 'コミットした1行メモ' }),
  ).toContainText('backlog温室のカフェ')
  await expect(page.getByLabel('1行メモ', { exact: true })).toHaveValue('')

  await page.getByRole('button', { name: '楽しさ 最高' }).click()
  await page.getByLabel('かかったお金').fill('2400')
  await page.getByRole('button', { name: '下書きを保存' }).click()
  await expect(page.getByText('記録・下書き')).toBeVisible()

  await page.getByRole('link', { name: '記録の続きを書く' }).click()
  await expect(
    page.getByRole('button', { name: '楽しさ 最高' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('かかったお金')).toHaveValue('2400')
  await expect(page.getByText('温室のカフェ')).toBeVisible()

  await expect(page.getByText('6つ全部を選ぶと、点数が出ます')).toBeVisible()
  await page.getByRole('button', { name: '会話 弾んだ' }).click()
  await page.getByRole('button', { name: '距離感 少し' }).click()
  await page.getByRole('button', { name: '次の約束 話だけ' }).click()
  await page.getByRole('button', { name: '発見 あり' }).click()
  await page.getByRole('button', { name: '障害 なし' }).click()
  await expect(page.getByText('DVSS:1.0/F:H/T:H/C:L/N:L/K:H/I:N')).toBeVisible()

  await page.getByLabel('所感').fill('温室が暖かくて、長居した。')
  await page.getByRole('button', { name: 'Submit review' }).click()
  await expect(page.getByText('記録・確定済み')).toBeVisible()
  await expect(page.getByText('8.3 High')).toBeVisible()

  await page.getByRole('link', { name: 'Pull requests' }).first().click()
  await page.getByRole('button', { name: 'Merged' }).click()
  await expect(listItem).toContainText('2,400円')
  await expect(listItem).toContainText('8.3 High')
  await expect(listItem).not.toContainText('review required')

  await page.getByLabel('デートを検索').fill(`score:>=8.3 ${title}`)
  await page.getByLabel('デートを検索').press('Enter')
  await expect(page.getByText('1件見つかりました')).toBeVisible()
  await page.getByLabel('デートを検索').fill(`score:>8.3 ${title}`)
  await page.getByLabel('デートを検索').press('Enter')
  await expect(page.getByText('0件見つかりました')).toBeVisible()
})

test('中止したデートには、1行メモだけを足せる', async ({ page }, {
  project,
}) => {
  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(`花火(${project.name})`)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await page.getByRole('button', { name: 'Close pull request' }).click()
  await page.getByRole('link', { name: '1行メモを書く' }).click()

  await page.getByRole('button', { name: '次の対策' }).click()
  await page.getByLabel('1行メモ', { exact: true }).fill('雨の日の行き先')
  await page.getByRole('button', { name: 'Commit' }).click()
  await expect(
    page.getByRole('list', { name: 'コミットした1行メモ' }),
  ).toContainText('fix雨の日の行き先')
  await expect(page.getByRole('button', { name: '下書きを保存' })).toBeHidden()

  await page.getByRole('link', { name: /^#\d+$/ }).click()
  await expect(page.getByText('1行メモ・1件')).toBeVisible()
})
