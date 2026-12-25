import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import { apiClient } from '@/shared/api-client'
import { readToday } from '@/shared/read-today'

type StatusChange =
  | { action: 'merge'; heldOn?: string }
  | { action: 'close' }
  | { action: 'reopen' }

const outingEndpoint = apiClient.outings[':number']

function sendStatusChange(number: number, change: StatusChange) {
  const param = { number: String(number) }

  switch (change.action) {
    case 'merge':
      return parseResponse(
        outingEndpoint.merge.$post({
          param,
          json: { heldOn: change.heldOn, today: readToday() },
        }),
      )
    case 'close':
      return parseResponse(outingEndpoint.close.$post({ param }))
    case 'reopen':
      return parseResponse(outingEndpoint.reopen.$post({ param }))
  }
}

export function useChangeOutingStatus(number: number) {
  const queryClient = useQueryClient()
  const reloadOutings = () =>
    queryClient.invalidateQueries({ queryKey: ['outings'] })

  return useMutation({
    mutationFn: (change: StatusChange) => sendStatusChange(number, change),
    onSuccess: reloadOutings,
    // 別の端末で先に変えていて断られることがある。圏外だと読み直しが終わらないので、待たない。
    onError: () => {
      reloadOutings()
    },
  })
}
