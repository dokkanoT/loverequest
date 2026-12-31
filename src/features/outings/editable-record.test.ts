import { expect, test } from 'vitest'
import { toEditableRecord, toRecord } from '@/features/outings/editable-record'

const record = {
  id: '6f1c1a52-6f0e-4c0e-9d1b-0b8f3f0a7c11',
  costYen: 0,
  impression: 'ペンギンの前から動かなかった。',
  fun: 'H',
  talk: 'L',
  closeness: null,
  nextPlan: 'N',
  discovery: null,
  incident: 'N',
  submittedAt: null,
} as const

test('下書きを開いてそのまま保存しても、中身は変わらない。0円も残る', () => {
  const { submittedAt, ...sentRecord } = record

  expect(toRecord(toEditableRecord(record))).toEqual(sentRecord)
})

test('まだ記録がなければ、idだけを作り、ほかは空で送る', () => {
  expect(toRecord(toEditableRecord(null))).toEqual({
    id: expect.any(String),
    costYen: null,
    impression: null,
    fun: null,
    talk: null,
    closeness: null,
    nextPlan: null,
    discovery: null,
    incident: null,
  })
})
