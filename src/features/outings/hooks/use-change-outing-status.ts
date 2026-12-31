import { useMutation, useQueryClient } from '@tanstack/react-query'
import { parseResponse } from 'hono/client'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { apiClient } from '@/shared/api-client'
import { readToday } from '@/shared/read-today'

export type StatusChange =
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

const statusAfter = {
  merge: 'merged',
  close: 'closed',
  reopen: 'draft',
} as const

function applyChange(outing: OutingWithStops, change: StatusChange) {
  const askedHeldOn = change.action === 'merge' ? change.heldOn : undefined

  const status = statusAfter[change.action]
  const changedOuting = {
    ...outing,
    status,
    heldOn: askedHeldOn ?? outing.heldOn,
  }
  if (status === 'draft') {
    return changedOuting
  }

  // 対策と苦手な言葉の知らせは、計画中のデートだけに出す。
  return {
    ...changedOuting,
    checks: outing.checks.filter(({ kind }) => kind === 'todo'),
    deniedWords: [],
  }
}

export function useChangeOutingStatus(number: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (change: StatusChange) => sendStatusChange(number, change),
    // 変えた直後に電波が切れると、読み直せない。変わったことが分かるよう、先に画面へ反映する。
    onSuccess: (_, change) => {
      queryClient.setQueryData<OutingWithStops>(
        ['outings', String(number)],
        (outing) => outing && applyChange(outing, change),
      )
    },
    // 断られたときも、別の端末で先に変えたことがあるので読み直す。圏外だと終わらないので、待たない。
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['outings'] })
      // Mergeすると、入れておいた行きたい場所が閉じる。
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
  })
}
