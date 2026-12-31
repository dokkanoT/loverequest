import { expect, test } from '@playwright/test'
import { ownerStatePath } from './owner-state.ts'

test.use({ storageState: ownerStatePath })

test('相手の項目を足し、直し、消す。分かったことは種類を選んで書き直す', async ({
  page,
}, { project }) => {
  // スマホとパソコンの2回動くので、見分けられる名前にする。
  const name = (content: string) => `${content}(${project.name})`
  const section = (title: string) => page.getByRole('region', { name: title })

  await page.goto('/')
  await page.getByRole('link', { name: 'README' }).click()
  await expect(page.getByRole('heading', { name: 'とも' })).toBeVisible()

  await page.getByRole('button', { name: '編集', exact: true }).click()
  for (const [title, content] of [
    ['Allowlist', name('ラッコ')],
    ['Denylist', name('炭酸')],
    ['TODO', name('好きな花')],
  ] as const) {
    await section(title).getByRole('textbox').fill(content)
    await section(title).getByRole('button', { name: 'Add' }).click()
    await expect(section(title).getByRole('listitem')).toContainText([content])
  }

  await page
    .getByRole('button', { name: `「${name('ラッコ')}」を編集` })
    .click()
  await page.getByLabel('内容').fill(name('ラッコの昼寝'))
  await page.getByRole('button', { name: '保存' }).click()
  await expect(section('Allowlist')).toContainText(name('ラッコの昼寝'))

  await page.getByRole('button', { name: `「${name('炭酸')}」を編集` }).click()
  await page.getByRole('button', { name: '削除' }).click()
  await page.getByRole('button', { name: '削除する' }).click()
  await expect(section('Denylist')).not.toContainText(name('炭酸'))

  await page.getByRole('button', { name: '編集を終える' }).click()
  await page.getByRole('checkbox', { name: name('好きな花') }).click()
  await page.getByRole('button', { name: '近況' }).click()
  await page.getByLabel('内容').fill(name('ひまわりを育てている'))
  await page.getByRole('button', { name: '保存' }).click()
  await expect(section('Changelog')).toContainText(name('ひまわりを育てている'))
  await expect(section('TODO')).not.toContainText(name('好きな花'))

  await page.reload()
  await expect(section('Allowlist')).toContainText(name('ラッコの昼寝'))
  await expect(section('Changelog')).toContainText(name('ひまわりを育てている'))
  await expect(section('Denylist')).not.toContainText(name('炭酸'))
})

test('デートで残した1行メモが、相手のページに出る', async ({ page }, {
  project,
}) => {
  const memo = `クラゲ(${project.name})`

  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(`夜の水族館(${project.name})`)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await page.getByRole('link', { name: /記録を/ }).click()
  await page.getByRole('button', { name: '好き' }).click()
  await page.getByLabel('1行メモ', { exact: true }).fill(memo)
  await page.getByRole('button', { name: 'Commit' }).click()
  await expect(
    page.getByRole('list', { name: 'コミットした1行メモ' }),
  ).toContainText(memo)

  await page.getByRole('link', { name: 'README' }).click()
  await expect(page.getByRole('region', { name: 'Allowlist' })).toContainText(
    memo,
  )
})
