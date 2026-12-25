import { Button, Spinner, Text } from '@primer/react'
import { LoadErrorBanner } from '@/features/outings/components/load-error-banner'
import { OutingTable } from '@/features/outings/components/outing-table'
import { useSearchOutings } from '@/features/outings/hooks/use-search-outings'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-search-results.module.css'

type OutingSearchResultsProps = {
  search: string
  onClear: () => void
}

export function OutingSearchResults({
  search,
  onClear,
}: OutingSearchResultsProps) {
  const { data: outings, isError, refetch } = useSearchOutings(search)

  // 読み直しに失敗しても、前に読み込めたものは出したままにする。
  if (!outings) {
    return isError ? (
      <LoadErrorBanner onRetry={() => refetch()} />
    ) : (
      <Spinner srText="検索中" />
    )
  }

  return (
    <OutingTable
      outings={outings}
      emptyMessage="見つかりませんでした。中止したデートは is:closed で探せます"
      header={
        <div className={styles.header}>
          <Text role="status" weight="semibold">
            {outings.length}件見つかりました
          </Text>
          <Button
            variant="invisible"
            className={formControlStyles.control}
            onClick={onClear}
          >
            検索をやめる
          </Button>
        </div>
      }
    />
  )
}
