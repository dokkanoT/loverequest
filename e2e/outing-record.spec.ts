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

  await page.getByRole('button', { name: '楽しさ 最高' }).click()
  await page.getByLabel('かかったお金').fill('2400')
  await page.getByRole('button', { name: '下書きを保存' }).click()
  await expect(page.getByText('記録・下書き')).toBeVisible()

  await page.getByRole('link', { name: '記録の続きを書く' }).click()
  await expect(
    page.getByRole('button', { name: '楽しさ 最高' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('かかったお金')).toHaveValue('2400')

  await page.getByLabel('所感').fill('温室が暖かくて、長居した。')
  await page.getByRole('button', { name: 'Submit review' }).click()
  await expect(page.getByText('記録・確定済み')).toBeVisible()

  await page.getByRole('link', { name: 'Pull requests' }).first().click()
  await page.getByRole('button', { name: 'Merged' }).click()
  await expect(listItem).toContainText('2,400円')
  await expect(listItem).not.toContainText('review required')
})
