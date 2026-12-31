import { IssueClosedIcon, IssueOpenedIcon } from '@primer/octicons-react'
import { Banner, Button } from '@primer/react'
import { useEditIdea } from '@/features/ideas/hooks/use-edit-idea'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './idea-row.module.css'

export function IdeaRow({ idea }: { idea: Idea }) {
  const { mutate, isPending, error } = useEditIdea(idea.number)
  const isClosed = idea.closedAt !== null
  const action = isClosed ? 'Reopen' : 'Close'

  return (
    <li className={styles.row}>
      {isClosed ? (
        <IssueClosedIcon className={styles.closedIcon} />
      ) : (
        <IssueOpenedIcon className={styles.openIcon} />
      )}
      <div className={styles.idea}>
        <span className={styles.content}>{idea.content}</span>
        <span className={styles.details}>
          #{idea.number}
          {idea.sourceOuting && ` ${idea.sourceOuting.title}で話に出た`}
        </span>
      </div>
      <Button
        className={formControlStyles.control}
        aria-label={`${action}: ${idea.content}`}
        loading={isPending}
        onClick={() => mutate({ isClosed: !isClosed })}
      >
        {action}
      </Button>
      {error && (
        <Banner
          className={styles.error}
          variant="critical"
          title={describeRequestError(error)}
          role="alert"
        />
      )}
    </li>
  )
}
