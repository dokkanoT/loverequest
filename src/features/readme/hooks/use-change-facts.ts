import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { type InferRequestType, parseResponse } from 'hono/client'
import type { Fact, Partner } from '@/features/partner/hooks/use-partner'
import { apiClient } from '@/shared/api-client'

export type NewFact = InferRequestType<typeof apiClient.facts.$post>['json']
export type FactChanges = InferRequestType<
  (typeof apiClient.facts)[':id']['$patch']
>['json']

// 変えた直後に電波が切れると、読み直せない。変わったことが分かるよう、先に画面へ反映する。
function updateCachedFacts(
  queryClient: QueryClient,
  change: (facts: Fact[]) => Fact[],
) {
  queryClient.setQueryData<Partner | null>(
    ['partner'],
    (partner) => partner && { ...partner, facts: change(partner.facts) },
  )
}

// 断られたときも、別の端末で先に変えたことがあるので読み直す。圏外だと終わらないので、待たない。
function refetchFacts(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ['partner'] })
}

export function useAddFact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fact: NewFact) =>
      parseResponse(apiClient.facts.$post({ json: fact })),
    onSuccess: (_, fact) =>
      updateCachedFacts(queryClient, (facts) => [
        {
          ...fact,
          learnedOn: fact.learnedOn ?? null,
          sourceOutingNumber: null,
        },
        ...facts,
      ]),
    onSettled: () => refetchFacts(queryClient),
  })
}

export function useEditFact(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (changes: FactChanges) =>
      parseResponse(
        apiClient.facts[':id'].$patch({ param: { id }, json: changes }),
      ),
    onSuccess: (_, changes) =>
      updateCachedFacts(queryClient, (facts) =>
        facts.map((fact) => (fact.id === id ? { ...fact, ...changes } : fact)),
      ),
    onSettled: () => refetchFacts(queryClient),
  })
}

export function useRemoveFact(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      parseResponse(apiClient.facts[':id'].$delete({ param: { id } })),
    onSuccess: () =>
      updateCachedFacts(queryClient, (facts) =>
        facts.filter((fact) => fact.id !== id),
      ),
    onSettled: () => refetchFacts(queryClient),
  })
}
