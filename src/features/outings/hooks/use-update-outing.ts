import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/shared/api-client'

const outingEndpoint = apiClient.outings[':number']
type OutingChanges = InferRequestType<typeof outingEndpoint.$patch>['json']

export function useUpdateOuting(number: string) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: (changes: OutingChanges) =>
      parseResponse(
        outingEndpoint.$patch({ param: { number }, json: changes }),
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['outings'] })
      router.replace(`/pulls/${number}`)
    },
  })
}
