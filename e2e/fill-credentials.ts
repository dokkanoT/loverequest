import type { Page } from '@playwright/test'
import {
  browserTestVariables,
  ownerPassword,
} from '../src/testing/variables.ts'

export async function fillCredentials(page: Page) {
  await page.getByLabel('メールアドレス').fill(browserTestVariables.OWNER_EMAIL)
  await page.getByLabel('パスワード').fill(ownerPassword)
}
