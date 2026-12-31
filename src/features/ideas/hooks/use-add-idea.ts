import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { apiClient } from '@/shared/api-client'

type NewIdea = InferRequestType<typeof apiClient.ideas.$post>['json']

export function useAddIdea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newIdea: NewIdea) =>
      parseResponse(apiClient.ideas.$post({ json: newIdea })),
    // 足した直後に電波が切れると、読み直せない。足せたことが分かるよう、先に画面へ反映する。
    onSuccess: ({ idea: { number } }, newIdea) => {
      queryClient.setQueryData<Idea[]>(
        ['ideas'],
        (ideas) =>
          ideas && [
            {
              ...newIdea,
              number,
              closedAt: null,
              sourceOuting: null,
              usedOuting: null,
            },
            ...ideas,
          ],
      )
      // 圏外だと終わらないので、待たない。
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
  })
}
