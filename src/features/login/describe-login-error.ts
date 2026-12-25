export type LoginError = { code?: string; status: number }

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'メールアドレスかパスワードが違います',
  NETWORK_ERROR: 'つながりませんでした。電波を確かめて、もう一度試してください',
  SIGN_UP_NOT_ALLOWED: 'このメールアドレスでは登録できません',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    '登録は済んでいます。ログインしてください',
}

export function describeLoginError({ code, status }: LoginError) {
  if (status === 429) {
    return '続けて間違えたので、少し待ってから試してください'
  }

  return (
    messages[code ?? ''] ??
    'うまくいきませんでした。時間をおいて、もう一度試してください'
  )
}
