import { useQuery } from '@tanstack/react-query'
import { type InferResponseType, parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

type OutingResponse = InferResponseType<
  (typeof apiClient.outings)[':number']['$get'],
  200
>
export type OutingWithStops = OutingResponse['outing']
export type Stop = OutingWithStops['stops'][number]
export type OutingMemo = OutingWithStops['memos'][number]
export type OutingCheck = OutingWithStops['checks'][number]
export type OutingRecord = NonNullable<OutingWithStops['record']>

async function fetchOuting(number: string) {
  const { outing } = await parseResponse(
    apiClient.outings[':number'].$get({ param: { number } }),
  )
  return outing
}

export function useOuting(number: string) {
  return useQuery({
    queryKey: ['outings', number],
    queryFn: () => fetchOuting(number),
  })
}

// 編集の画面で使う。前に読んだ古い内容から直すと、別の端末で直した分を消してしまうので、開くたびに読む。
// 開いた後は読み直さない。書いている途中で中身が変わらないようにするため。
export function useOutingToEdit(number: string) {
  return useQuery({
    queryKey: ['outing-to-edit', number],
    queryFn: () => fetchOuting(number),
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  })
}
