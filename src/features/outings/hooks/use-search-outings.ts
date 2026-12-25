import { useQuery } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export function useSearchOutings(search: string) {
  return useQuery({
    queryKey: ['outings', 'search', search],
    // 標準では、圏外だと待ち続け、失敗しても数秒やり直す。検索はすぐ押し直せるので、待たせずに伝える。
    networkMode: 'always',
    retry: false,
    queryFn: async () => {
      const { outings } = await parseResponse(
        apiClient.outings.search.$post({ json: { search } }),
      )
      return outings
    },
  })
}
