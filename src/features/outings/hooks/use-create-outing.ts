import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/shared/api-client'

type NewOuting = InferRequestType<typeof apiClient.outings.$post>['json']

export function useCreateOuting() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: (newOuting: NewOuting) =>
      parseResponse(apiClient.outings.$post({ json: newOuting })),
    onSuccess: async ({ outing }) => {
      await queryClient.invalidateQueries({ queryKey: ['outings'] })
      router.push(`/pulls/${outing.number}`)
    },
  })
}
