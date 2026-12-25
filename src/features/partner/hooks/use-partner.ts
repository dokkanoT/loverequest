import { useQuery } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export function usePartner() {
  return useQuery({
    queryKey: ['partner'],
    queryFn: async () => {
      const { partner } = await parseResponse(apiClient.partners.current.$get())
      return partner
    },
  })
}
