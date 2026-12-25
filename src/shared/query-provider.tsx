'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

export function QueryProvider({ children }: { children: ReactNode }) {
  // ファイルの一番外で作ると、サーバーでは全員が同じものを使ってしまう。
  const [queryClient] = useState(
    () =>
      new QueryClient({
        // 標準では、つながるまで待ち続ける。待たせず、送れなかったことをすぐ伝える。
        defaultOptions: { mutations: { networkMode: 'always' } },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
