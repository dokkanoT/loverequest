import { useQuery } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export function useSearchOutings(search: string) {
  return useQuery({
    queryKey: ['outings', 'search', search],
    queryFn: async () => {
      const { outings } = await parseResponse(
        apiClient.outings.search.$post({ json: { search } }),
      )
      return outings
    },
  })
}
