import { expect, test } from 'vitest'
import { readOutingInput } from '@/features/outings/read-outing-input'

function createFormData(values: Record<string, string>) {
  const formData = new FormData()
  for (const [name, value] of Object.entries(values)) {
    formData.set(name, value)
  }
  return formData
}

test('空のままの欄は、nullにする', () => {
  const formData = createFormData({
    title: '陶芸体験',
    heldOn: '',
    area: ' ',
    meeting: '',
    budgetYen: '',
    description: '',
  })

  expect(readOutingInput(formData)).toEqual({
    title: '陶芸体験',
    heldOn: null,
    area: null,
    meeting: null,
    budgetYen: null,
    description: null,
    isGroup: false,
  })
})

test('予算の0円は、未定と区別する', () => {
  const formData = createFormData({ title: '散歩', budgetYen: '0' })

  expect(readOutingInput(formData).budgetYen).toBe(0)
})
