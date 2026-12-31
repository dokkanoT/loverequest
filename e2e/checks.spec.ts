import { expect, type Page, test } from '@playwright/test'
import { ownerStatePath } from './owner-state.ts'

test.use({ storageState: ownerStatePath })

async function createDraft(page: Page, title: string) {
  await page.goto('/pulls/new')
  await page.getByLabel('タイトル').fill(title)
  await page.getByRole('button', { name: 'Draftを作る' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
}

test('記録に残した対策が次のデートに出て、終わらせても元に戻せる', async ({
  page,
}, { project }) => {
  // スマホとパソコンの2回動くので、見分けられる名前にする。
  const carryover = `歩きやすい道を選ぶ(${project.name})`
  const checks = page.getByRole('list', { name: 'Checks' })

  await createDraft(page, `坂の多い町(${project.name})`)
  await page.getByRole('link', { name: '記録を書く' }).click()
  await page.getByRole('button', { name: '次の対策' }).click()
  await page.getByLabel('1行メモ', { exact: true }).fill(carryover)
  await page.getByRole('button', { name: 'Commit' }).click()
  await expect(
    page.getByRole('list', { name: 'コミットした1行メモ' }),
  ).toContainText(carryover)

  await createDraft(page, `川沿いの町(${project.name})`)
  await expect(checks).toContainText(carryover)

  await page.getByRole('checkbox', { name: carryover }).click()
  await expect(page.getByText(`「${carryover}」を終わりに`)).toBeVisible()
  await expect(page.getByRole('checkbox', { name: carryover })).toHaveCount(0)

  await page.getByRole('button', { name: '元に戻す' }).click()
  await expect(page.getByRole('checkbox', { name: carryover })).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('checkbox', { name: carryover }),
  ).not.toBeChecked()
})

test('やることを足し、直し、終わらせ、消す', async ({ page }, { project }) => {
  const todo = `店を予約する(${project.name})`
  const editedTodo = `窓ぎわの席を予約する(${project.name})`

  await createDraft(page, `港の食堂(${project.name})`)
  await page.getByLabel('やることを足す').fill(todo)
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(page.getByRole('checkbox', { name: todo })).toBeVisible()

  await page.getByRole('button', { name: `編集: ${todo}` }).click()
  await page.getByLabel(/^内容/).fill(editedTodo)
  await page.getByRole('button', { name: '保存' }).click()
  // 続けてSpaceを押しても効く。送っている間に、キーボードの位置を失わない。
  await page.getByRole('checkbox', { name: editedTodo }).press('Space')
  await expect(page.getByRole('checkbox', { name: editedTodo })).toBeChecked()
  await page.keyboard.press('Space')
  await expect(
    page.getByRole('checkbox', { name: editedTodo }),
  ).not.toBeChecked()
  await page.keyboard.press('Space')
  await expect(page.getByRole('checkbox', { name: editedTodo })).toBeChecked()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: editedTodo })).toBeChecked()

  await page.getByRole('button', { name: `編集: ${editedTodo}` }).click()
  await page.getByRole('button', { name: '削除' }).click()
  await page.getByRole('button', { name: '削除する' }).click()
  await expect(page.getByRole('checkbox', { name: editedTodo })).toHaveCount(0)
})

test('苦手な言葉が流れにあると知らせ、直すと消える', async ({ page }, {
  project,
}) => {
  const dislike = `激辛(${project.name})`
  const warning = page.getByText('流れに、苦手な言葉があります')

  await page.goto('/readme')
  await page.getByRole('button', { name: '編集', exact: true }).click()
  await page.getByLabel('Denylistに足す').fill(dislike)
  await page
    .getByRole('region', { name: /Denylist/ })
    .getByRole('button', { name: 'Add' })
    .click()
  await expect(page.getByLabel('Denylistに足す')).toHaveValue('')

  await createDraft(page, `カレーの店(${project.name})`)
  await page.getByRole('link', { name: '流れを編集' }).click()
  await page.getByRole('button', { name: '流れを追加' }).click()
  await page.getByLabel('場所').fill(`${dislike}カレー`)
  await page.getByRole('button', { name: '保存' }).click()
  await expect(warning).toBeVisible()
  await expect(page.getByText(`「${dislike}」：${dislike}カレー`)).toBeVisible()

  await page.getByRole('link', { name: '流れを編集' }).click()
  await page.getByLabel('場所').fill('甘口カレー')
  await page.getByRole('button', { name: '保存' }).click()
  await expect(page.getByText('甘口カレー')).toBeVisible()
  await expect(warning).toHaveCount(0)
})
