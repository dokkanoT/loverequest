import { ChevronLeftIcon } from '@primer/octicons-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './back-link.module.css'

export function BackLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <Link href={href} className={styles.link}>
      <ChevronLeftIcon />
      {children}
    </Link>
  )
}
