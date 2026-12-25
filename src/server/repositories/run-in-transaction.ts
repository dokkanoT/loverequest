import { getDatabase } from '@/db/client'

type Database = ReturnType<typeof getDatabase>
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

// どこまでを1つにまとめるかはserviceが決める。serviceはDBを直接触れないので、ここを通す。
export function runInTransaction<Result>(
  work: (transaction: Transaction) => Promise<Result>,
) {
  return getDatabase().transaction(work)
}
