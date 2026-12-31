import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import type { Outing } from '@/features/outings/hooks/use-outings'
import { apiClient } from '@/shared/api-client'

type AddIdeaInput = {
  outing: Pick<Outing, 'number' | 'title' | 'status'>
  stopId: string
}

export function useAddIdeaToOuting(ideaNumber: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ outing, stopId }: AddIdeaInput) =>
      parseResponse(
        apiClient.outings[':number'].ideas.$post({
          param: { number: String(outing.number) },
          json: { ideaNumber, stopId },
        }),
      ),
    // 入れた直後に電波が切れると、読み直せない。入ったことが分かるよう、先に画面へ反映する。
    onSuccess: (_, { outing: { number, title, status } }) => {
      queryClient.setQueryData<Idea[]>(['ideas'], (ideas) =>
        ideas?.map((idea) =>
          idea.number === ideaNumber
            ? { ...idea, usedOuting: { number, title, status } }
            : idea,
        ),
      )
    },
    // 断られたときも、別の端末で先に変えたことがあるので読み直す。圏外だと終わらないので、待たない。
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
      queryClient.invalidateQueries({ queryKey: ['outings'] })
    },
  })
}
