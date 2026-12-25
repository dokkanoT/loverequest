import { useQuery } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export function useSearchOutings(search: string) {
  return useQuery({
    queryKey: ['outings', 'search', search],
    // 標準では、つながるまで待ち続ける。検索は圏外で使えないので、読み込めなかったことを伝える。
    networkMode: 'always',
    queryFn: async () => {
      const { outings } = await parseResponse(
        apiClient.outings.search.$post({ json: { search } }),
      )
      return outings
    },
  })
}
