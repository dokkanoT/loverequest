import { expect, test } from '@playwright/test'
import { fillCredentials } from './fill-credentials.ts'
import { ownerStatePath } from './owner-state.ts'

test('はじめて使う人が、登録し、相手の呼び名を入れてOverviewを開く', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'はじめて使うので' }).click()
  await fillCredentials(page)
  await page.getByRole('button', { name: '登録', exact: true }).click()

  await page.getByLabel('相手の呼び名').fill('とも')
  await page.getByRole('button', { name: 'はじめる' }).click()

  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()

  await page.context().storageState({ path: ownerStatePath })
})
