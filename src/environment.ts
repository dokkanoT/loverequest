import { z } from 'zod'

const databaseSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
})

const environmentSchema = databaseSchema.extend({
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
  OWNER_EMAIL: z.email().toLowerCase(),
})

type Variables = Record<string, string | undefined>

export function readEnvironment(variables: Variables = process.env) {
  return parseVariables(environmentSchema, variables)
}

// マイグレーションだけを動かす場所には、認証の値を渡さずに済ませる。
export function readDatabaseEnvironment(variables: Variables = process.env) {
  return parseVariables(databaseSchema, variables)
}

function parseVariables<Schema extends z.ZodType>(
  schema: Schema,
  variables: Variables,
): z.infer<Schema> {
  const result = schema.safeParse(variables)

  if (!result.success) {
    const names = new Set(result.error.issues.map((issue) => issue.path[0]))
    // 値にはパスワードが入っているので、名前だけを出す。
    throw new Error(
      `環境変数が足りないか、形が正しくありません: ${[...names].join(', ')}`,
    )
  }

  return result.data
}
