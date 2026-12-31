import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import type {
  OutingCheck,
  OutingWithStops,
} from '@/features/outings/hooks/use-outing'
import { apiClient } from '@/shared/api-client'

const checkEndpoint = apiClient.checks[':id']

type OutingCheckChanges = InferRequestType<typeof checkEndpoint.$patch>['json']

// 変えた直後に電波が切れると、読み直せない。変わったことが分かるよう、先に画面へ反映する。
function updateCachedChecks(
  queryClient: QueryClient,
  outingNumber: number,
  change: (checks: OutingCheck[]) => OutingCheck[],
) {
  queryClient.setQueryData<OutingWithStops>(
    ['outings', String(outingNumber)],
    (outing) => outing && { ...outing, checks: change(outing.checks) },
  )
}

// 対策はほかの計画中のデートにも出ているので、全部読み直す。圏外だと終わらないので、待たない。
function refetchOutings(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ['outings'] })
}

function applyChanges(
  check: OutingCheck,
  {
    content = check.content,
    isCompleted = check.completedAt !== null,
  }: OutingCheckChanges,
) {
  return {
    ...check,
    content,
    completedAt: isCompleted
      ? (check.completedAt ?? new Date().toISOString())
      : null,
  }
}

function replaceCheck(checks: OutingCheck[], changed: OutingCheck) {
  // 終わった対策は、もう一覧にない。元に戻したときは、足し直す。
  const replaced = checks.some(({ id }) => id === changed.id)
    ? checks.map((check) => (check.id === changed.id ? changed : check))
    : [changed, ...checks]

  return replaced.filter(
    ({ kind, completedAt }) => kind === 'todo' || completedAt === null,
  )
}

export function useAddTodo(outingNumber: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (todo: { id: string; content: string }) =>
      parseResponse(
        apiClient.checks.$post({ json: { ...todo, outingNumber } }),
      ),
    onSuccess: (_, todo) =>
      updateCachedChecks(queryClient, outingNumber, (checks) => [
        ...checks,
        { ...todo, kind: 'todo', completedAt: null, sourceOutingNumber: null },
      ]),
    onSettled: () => refetchOutings(queryClient),
  })
}

export function useEditOutingCheck(outingNumber: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      check: { id },
      changes,
    }: {
      check: OutingCheck
      changes: OutingCheckChanges
    }) => parseResponse(checkEndpoint.$patch({ param: { id }, json: changes })),
    onSuccess: (_, { check, changes }) =>
      updateCachedChecks(queryClient, outingNumber, (checks) =>
        replaceCheck(checks, applyChanges(check, changes)),
      ),
    onSettled: () => refetchOutings(queryClient),
  })
}

export function useRemoveOutingCheck(outingNumber: number, id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => parseResponse(checkEndpoint.$delete({ param: { id } })),
    onSuccess: () =>
      updateCachedChecks(queryClient, outingNumber, (checks) =>
        checks.filter((check) => check.id !== id),
      ),
    onSettled: () => refetchOutings(queryClient),
  })
}
