import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { useRouter } from 'next/navigation'
import type { Stop } from '@/features/outings/hooks/use-outing'
import { apiClient } from '@/shared/api-client'

export function useReplaceStops(number: string) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: (stops: Stop[]) =>
      parseResponse(
        apiClient.outings[':number'].stops.$put({
          param: { number },
          json: { stops },
        }),
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['outings'] })
      router.replace(`/pulls/${number}`)
    },
  })
}
