import { useQuery } from '@tanstack/react-query'
import { type InferResponseType, parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

type OutingResponse = InferResponseType<
  (typeof apiClient.outings)[':number']['$get'],
  200
>
export type OutingWithStops = OutingResponse['outing']
export type Stop = OutingWithStops['stops'][number]

export function useOuting(number: string) {
  return useQuery({
    queryKey: ['outings', number],
    queryFn: async () => {
      const { outing } = await parseResponse(
        apiClient.outings[':number'].$get({ param: { number } }),
      )
      return outing
    },
  })
}
