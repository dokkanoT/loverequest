import { IssueClosedIcon, IssueOpenedIcon } from '@primer/octicons-react'
import { Banner, Button } from '@primer/react'
import { useState } from 'react'
import { EditIdeaForm } from '@/features/ideas/components/edit-idea-form'
import { useEditIdea } from '@/features/ideas/hooks/use-edit-idea'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './idea-row.module.css'

export function IdeaRow({ idea }: { idea: Idea }) {
  const [isEditing, setIsEditing] = useState(false)
  const { mutate, isPending, error } = useEditIdea(idea.number)
  const isClosed = idea.closedAt !== null
  const action = isClosed ? 'Reopen' : 'Close'

  if (isEditing) {
    return (
      <li className={styles.editingRow}>
        <EditIdeaForm idea={idea} onClose={() => setIsEditing(false)} />
      </li>
    )
  }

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
      <div className={styles.actions}>
        <Button
          className={formControlStyles.control}
          aria-label={`編集: ${idea.content}`}
          onClick={() => setIsEditing(true)}
        >
          編集
        </Button>
        <Button
          className={formControlStyles.control}
          aria-label={`${action}: ${idea.content}`}
          loading={isPending}
          onClick={() => mutate({ isClosed: !isClosed })}
        >
          {action}
        </Button>
      </div>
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
