import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { apiClient } from '@/shared/api-client'

const ideaEndpoint = apiClient.ideas[':number']

type IdeaChanges = InferRequestType<typeof ideaEndpoint.$patch>['json']

type EditIdeaInput = { number: number; changes: IdeaChanges }

function applyChanges(
  idea: Idea,
  { content = idea.content, isClosed = idea.closedAt !== null }: IdeaChanges,
) {
  return {
    ...idea,
    content,
    closedAt: isClosed ? (idea.closedAt ?? new Date().toISOString()) : null,
  }
}

export function useEditIdea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ number, changes }: EditIdeaInput) =>
      parseResponse(
        ideaEndpoint.$patch({
          param: { number: String(number) },
          json: changes,
        }),
      ),
    // 変えた直後に電波が切れると、読み直せない。変わったことが分かるよう、先に画面へ反映する。
    onSuccess: (_, { number, changes }) => {
      queryClient.setQueryData<Idea[]>(['ideas'], (ideas) =>
        ideas?.map((idea) =>
          idea.number === number ? applyChanges(idea, changes) : idea,
        ),
      )
    },
    // 断られたときも、別の端末で先に変えたことがあるので読み直す。圏外だと終わらないので、待たない。
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
  })
}
