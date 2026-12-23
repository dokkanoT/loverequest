import { z } from 'zod'

const environmentSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
})

export function readEnvironment(
  variables: Record<string, string | undefined> = process.env,
) {
  const result = environmentSchema.safeParse(variables)

  if (!result.success) {
    const names = new Set(result.error.issues.map((issue) => issue.path[0]))
    // 値にはパスワードが入っているので、名前だけを出す。
    throw new Error(
      `環境変数が足りないか、形が正しくありません: ${[...names].join(', ')}`,
    )
  }

  return result.data
}
