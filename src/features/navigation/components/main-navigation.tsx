'use client'

import {
  BookIcon,
  GitPullRequestIcon,
  HomeIcon,
  IssueOpenedIcon,
} from '@primer/octicons-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './main-navigation.module.css'

const destinations = [
  { href: '/', label: 'Overview', Icon: HomeIcon },
  { href: '/pulls', label: 'Pull requests', Icon: GitPullRequestIcon },
  { href: '/issues', label: 'Issues', Icon: IssueOpenedIcon },
  { href: '/readme', label: 'README', Icon: BookIcon },
]

function isCurrent(href: string, pathname: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

export function MainNavigation() {
  const pathname = usePathname()

  return (
    <nav aria-label="メニュー" className={styles.navigation}>
      {destinations.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          className={styles.link}
          aria-current={isCurrent(href, pathname) ? 'page' : undefined}
        >
          <Icon />
          {label}
        </Link>
      ))}
    </nav>
  )
}
