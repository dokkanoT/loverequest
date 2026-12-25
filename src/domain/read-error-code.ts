export function readErrorCode(error: unknown) {
  if (error instanceof Error && 'code' in error) {
    return String(error.code)
  }

  return '番号なし'
}
