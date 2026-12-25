import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'

export function useCreatePartner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newPartner: { id: string; nickname: string }) =>
      parseResponse(apiClient.partners.$post({ json: newPartner })),
    // 断られたときも読み直す。別の端末で、先に登録していることがあるため。
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['partner'] }),
  })
}
