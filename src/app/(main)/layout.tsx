import type { ReactNode } from 'react'
import { AppHeader } from '@/features/navigation/components/app-header'
import { MainNavigation } from '@/features/navigation/components/main-navigation'
import { PartnerGate } from '@/features/partner/components/partner-gate'
import { QueryProvider } from '@/shared/query-provider'
import styles from './layout.module.css'

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <div className={styles.layout}>
        <AppHeader />
        <MainNavigation />
        <main className={styles.main}>
          <PartnerGate>{children}</PartnerGate>
        </main>
      </div>
    </QueryProvider>
  )
}
