import { expect, test } from '@playwright/test'
import { fillCredentials } from './fill-credentials.ts'

test('はじめて使う人が、登録してOverviewを開く', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'はじめて使うので' }).click()
  await fillCredentials(page)
  await page.getByRole('button', { name: '登録', exact: true }).click()

  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
})
