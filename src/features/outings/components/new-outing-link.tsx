'use client'

import { LinkButton } from '@primer/react'
import Link from 'next/link'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './new-outing-link.module.css'

export function NewOutingLink() {
  return (
    <LinkButton
      as={Link}
      href="/pulls/new"
      variant="primary"
      className={formControlStyles.control}
    >
      New<span className={styles.longLabel}> pull request</span>
    </LinkButton>
  )
}
