import { findOutingsByStatus } from '@/server/repositories/outing-repository'

// 中止したデートは出さない。
export async function listOutings(userId: string) {
  const outings = await findOutingsByStatus(userId, ['draft', 'merged'])

  return outings.map(({ recordId, ...outing }) => ({
    ...outing,
    isReviewRequired: outing.status === 'merged' && recordId === null,
  }))
}
