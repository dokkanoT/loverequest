'use client'

import { BookIcon, PencilIcon } from '@primer/octicons-react'
import { Banner, Button, Heading, Spinner } from '@primer/react'
import { useState } from 'react'
import { usePartner } from '@/features/partner/hooks/use-partner'
import { FactList } from '@/features/readme/components/fact-list'
import { factSections } from '@/features/readme/fact-sections'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './readme.module.css'

export function Readme() {
  const { data: partner, error } = usePartner()
  const [isEditing, setIsEditing] = useState(false)

  // 読み直しに失敗しても、前に読み込めたものは出したままにする。
  if (!partner) {
    return error ? (
      <Banner variant="critical" title={describeRequestError(error)} />
    ) : (
      <Spinner srText="読み込み中" />
    )
  }

  return (
    <article className={styles.box}>
      <div className={styles.header}>
        <span className={styles.fileName}>
          <BookIcon /> README.md
        </span>
        <Button
          className={formControlStyles.control}
          leadingVisual={PencilIcon}
          aria-pressed={isEditing}
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? '編集を終える' : '編集'}
        </Button>
      </div>
      <div className={styles.body}>
        <Heading as="h1" variant="large" className={styles.nickname}>
          {partner.nickname}
        </Heading>
        <div className={styles.sections}>
          {factSections.map((section) => (
            <FactList
              key={section.kind}
              section={section}
              facts={partner.facts.filter(({ kind }) => kind === section.kind)}
              isEditing={isEditing}
            />
          ))}
        </div>
      </div>
    </article>
  )
}
