import type { OutingRecord } from '@/features/outings/hooks/use-outing'

type SentRecord = Omit<OutingRecord, 'submittedAt'>

// 入力欄はnullを扱えないので、書いている間は空の文字にしておく。
export type EditableRecord = Omit<SentRecord, 'costYen' | 'impression'> & {
  costYen: string
  impression: string
}

export function toEditableRecord(record: OutingRecord | null): EditableRecord {
  return {
    id: record?.id ?? crypto.randomUUID(),
    costYen: record?.costYen?.toString() ?? '',
    impression: record?.impression ?? '',
    fun: record?.fun ?? null,
    talk: record?.talk ?? null,
    closeness: record?.closeness ?? null,
    nextPlan: record?.nextPlan ?? null,
    discovery: record?.discovery ?? null,
    incident: record?.incident ?? null,
  }
}

export function toRecord(record: EditableRecord): SentRecord {
  const costYen = record.costYen.trim()

  return {
    ...record,
    costYen: costYen === '' ? null : Number(costYen),
    impression: record.impression.trim() || null,
  }
}
