import { useQuery } from '@tanstack/react-query'
import { type InferResponseType, parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export type Outing = InferResponseType<
  typeof apiClient.outings.$get,
  200
>['outings'][number]

export function useOutings() {
  return useQuery({
    queryKey: ['outings'],
    queryFn: async () => {
      const { outings } = await parseResponse(apiClient.outings.$get())
      return outings
    },
  })
}
