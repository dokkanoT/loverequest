import { expect, test } from '@playwright/test'
import { fillCredentials } from './fill-credentials.ts'

test('ログインしていない人が、/login からログインしてOverviewを開く', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page).toHaveURL('/login')

  await fillCredentials(page)
  await page.getByRole('button', { name: 'ログイン', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()

  await page.reload()
  await expect(page).toHaveURL('/')
})
