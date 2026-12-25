import { getSessionCookie } from 'better-auth/cookies'
import { type NextRequest, NextResponse } from 'next/server'

// Next.jsが、画面を返す前に呼ぶ。Cookieがあるかだけを見る案内役で、守りではない。
// 本物のログインかどうかは、データを返すAPIの requireOwner が確かめる。
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|login|_next/static|_next/image|favicon.ico).*)'],
}
