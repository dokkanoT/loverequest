import '@primer/primitives/dist/css/primitives.css'
import '@primer/primitives/dist/css/functional/themes/light.css'
import '@primer/primitives/dist/css/functional/themes/dark.css'
import './global.css'
import { BaseStyles } from '@primer/react'
import { ThemeProvider } from '@primer/react/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'loverequest',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // 配色の属性をhtmlに置くのは、bodyの背景にもPrimerの色を使うため。
    <html
      lang="ja"
      data-color-mode="auto"
      data-light-theme="light"
      data-dark-theme="dark"
    >
      <BaseStyles as="body">
        <ThemeProvider colorMode="auto" contextOnly>
          {children}
        </ThemeProvider>
      </BaseStyles>
    </html>
  )
}
