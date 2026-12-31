import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { apiClient } from '@/shared/api-client'

const recordEndpoint = apiClient.outings[':number'].record

export type RecordToSave = {
  record: InferRequestType<typeof recordEndpoint.$put>['json']
  isSubmitting: boolean
}

function applyRecord(
  outing: OutingWithStops,
  { record, isSubmitting }: RecordToSave,
) {
  const submittedAt =
    outing.record?.submittedAt ??
    (isSubmitting ? new Date().toISOString() : null)

  return { ...outing, record: { ...record, submittedAt } }
}

export function useSaveOutingRecord(number: number) {
  const queryClient = useQueryClient()
  const param = { number: String(number) }

  return useMutation({
    // 確定だけが失敗しても、書いた内容は下書きとして残る。もう一度押せば、続きから確定できる。
    mutationFn: async ({ record, isSubmitting }: RecordToSave) => {
      await parseResponse(recordEndpoint.$put({ param, json: record }))
      if (isSubmitting) {
        await parseResponse(recordEndpoint.submit.$post({ param }))
      }
    },
    // 保存した直後に電波が切れると、読み直せない。保存できたことが分かるよう、先に画面へ反映する。
    onSuccess: (_, saved) => {
      queryClient.setQueryData<OutingWithStops>(
        ['outings', String(number)],
        (outing) => outing && applyRecord(outing, saved),
      )
      // 圏外だと終わらないので、待たない。
      queryClient.invalidateQueries({ queryKey: ['outings'] })
    },
  })
}
