import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import type { NewMemo } from '@/features/outings/outing-memo-kinds'
import { apiClient } from '@/shared/api-client'

export function useAddOutingMemo(number: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (memo: NewMemo) =>
      parseResponse(
        apiClient.outings[':number'].commits.$post({
          param: { number: String(number) },
          json: memo,
        }),
      ),
    onSuccess: (_, memo) => {
      // 記録の画面は、書いている途中で中身が変わらないよう読み直さない。足した分だけを画面に出す。
      queryClient.setQueryData<OutingWithStops>(
        ['outing-to-edit', String(number)],
        (outing) =>
          outing && {
            ...outing,
            memos: [
              ...outing.memos,
              { ...memo, createdAt: new Date().toISOString() },
            ],
          },
      )
      // 圏外だと終わらないので、待たない。
      queryClient.invalidateQueries({ queryKey: ['outings'] })
    },
  })
}
