import { IssueClosedIcon, IssueOpenedIcon } from '@primer/octicons-react'
import { Button } from '@primer/react'
import { useState } from 'react'
import { EditIdeaForm } from '@/features/ideas/components/edit-idea-form'
import { IdeaDetails } from '@/features/ideas/components/idea-details'
import { OutingPicker } from '@/features/ideas/components/outing-picker'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './idea-row.module.css'

type IdeaRowProps = { idea: Idea; isPending: boolean; onToggle: () => void }

export function IdeaRow({ idea, isPending, onToggle }: IdeaRowProps) {
  const [openForm, setOpenForm] = useState<'edit' | 'outing' | null>(null)
  const isClosed = idea.closedAt !== null
  const action = isClosed ? 'Reopen' : 'Close'

  const closeForm = () => setOpenForm(null)

  if (openForm) {
    return (
      <li className={styles.openedRow}>
        {openForm === 'edit' ? (
          <EditIdeaForm idea={idea} onClose={closeForm} />
        ) : (
          <OutingPicker idea={idea} onClose={closeForm} />
        )}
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
        <IdeaDetails idea={idea} />
      </div>
      <div className={styles.actions}>
        {idea.kind === 'place' && !isClosed && (
          <Button
            className={formControlStyles.control}
            aria-label={`PRに入れる: ${idea.content}`}
            onClick={() => setOpenForm('outing')}
          >
            PRに入れる
          </Button>
        )}
        <Button
          className={formControlStyles.control}
          aria-label={`編集: ${idea.content}`}
          onClick={() => setOpenForm('edit')}
        >
          編集
        </Button>
        <Button
          className={formControlStyles.control}
          aria-label={`${action}: ${idea.content}`}
          loading={isPending}
          onClick={onToggle}
        >
          {action}
        </Button>
      </div>
    </li>
  )
}
