import { useQuery } from '@tanstack/react-query'
import { type InferResponseType, parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export type Idea = InferResponseType<
  typeof apiClient.ideas.$get,
  200
>['ideas'][number]

export function useIdeas() {
  return useQuery({
    queryKey: ['ideas'],
    queryFn: async () => {
      const { ideas } = await parseResponse(apiClient.ideas.$get())
      return ideas
    },
  })
}
