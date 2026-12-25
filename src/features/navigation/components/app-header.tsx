import { HeartFillIcon } from '@primer/octicons-react'
import { Text } from '@primer/react'
import styles from './app-header.module.css'

export function AppHeader() {
  return (
    <header className={styles.header}>
      <HeartFillIcon size={24} className={styles.heart} />
      <Text weight="semibold">dates</Text>
    </header>
  )
}
