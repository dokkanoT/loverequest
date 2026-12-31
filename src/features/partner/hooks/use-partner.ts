import { useQuery } from '@tanstack/react-query'
import { type InferResponseType, parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export type Partner = NonNullable<
  InferResponseType<typeof apiClient.partners.current.$get, 200>['partner']
>
export type Fact = Partner['facts'][number]

export function usePartner() {
  return useQuery({
    queryKey: ['partner'],
    queryFn: async () => {
      const { partner } = await parseResponse(apiClient.partners.current.$get())
      return partner
    },
  })
}
