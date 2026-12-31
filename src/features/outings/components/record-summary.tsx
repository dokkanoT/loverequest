import { LinkButton } from '@primer/react'
import Link from 'next/link'
import { SectionBox } from '@/features/outings/components/section-box'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import formControlStyles from '@/shared/form-control.module.css'

function describeRecord({ status, record, memos }: OutingWithStops) {
  if (status === 'closed') {
    return { note: `1行メモ・${memos.length}件`, action: '1行メモを書く' }
  }
  if (!record) {
    return { note: '記録・まだ', action: '記録を書く' }
  }

  return record.submittedAt
    ? { note: '記録・確定済み', action: '記録を開く' }
    : { note: '記録・下書き', action: '記録の続きを書く' }
}

export function RecordSummary({ outing }: { outing: OutingWithStops }) {
  const { note, action } = describeRecord(outing)
  const isReviewRequired =
    outing.status === 'merged' && !outing.record?.submittedAt

  return (
    <SectionBox title="Postmortem" note={note}>
      <LinkButton
        as={Link}
        href={`/pulls/${outing.number}/postmortem`}
        variant={isReviewRequired ? 'primary' : 'default'}
        className={formControlStyles.control}
      >
        {action}
      </LinkButton>
    </SectionBox>
  )
}
