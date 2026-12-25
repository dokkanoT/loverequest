'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DetailedError } from 'hono/client'
import { type ReactNode, useState } from 'react'

// APIまで届いて断られたものは、もう一度送っても同じ。つながらないときと、サーバーの不調だけやり直す。
function shouldRetry(failureCount: number, error: Error) {
  const isRefused =
    error instanceof DetailedError && Number(error.statusCode) < 500

  return !isRefused && failureCount < 3
}

export function QueryProvider({ children }: { children: ReactNode }) {
  // ファイルの一番外で作ると、サーバーでは全員が同じものを使ってしまう。
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: shouldRetry },
          // 標準では、つながるまで待ち続ける。待たせず、送れなかったことをすぐ伝える。
          mutations: { networkMode: 'always' },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
