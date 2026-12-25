function readText(formData: FormData, name: string) {
  const text = String(formData.get(name) ?? '').trim()
  // 空のままの欄は「未定」。空の文字ではなくnullで送る。
  return text === '' ? null : text
}

export type OutingInput = ReturnType<typeof readOutingInput>

export function readOutingInput(formData: FormData) {
  const budgetYen = readText(formData, 'budgetYen')

  return {
    title: readText(formData, 'title') ?? '',
    heldOn: readText(formData, 'heldOn'),
    area: readText(formData, 'area'),
    meeting: readText(formData, 'meeting'),
    budgetYen: budgetYen === null ? null : Number(budgetYen),
    description: readText(formData, 'description'),
    isGroup: formData.has('isGroup'),
  }
}
