const comparisons = {
  '>=': (score: number, limit: number) => score >= limit,
  '>': (score: number, limit: number) => score > limit,
  '<=': (score: number, limit: number) => score <= limit,
  '<': (score: number, limit: number) => score < limit,
  '=': (score: number, limit: number) => score === limit,
}

type Operator = keyof typeof comparisons

export type ScoreCondition = { operator: Operator; limit: number }

const pattern = /^score:(?<operator>>=|>|<=|<)?(?<limit>\d+(\.\d+)?)$/i

export function parseScoreCondition(term: string): ScoreCondition | null {
  const groups = pattern.exec(term)?.groups
  if (!groups) {
    return null
  }

  return {
    operator: (groups.operator ?? '=') as Operator,
    limit: Number(groups.limit),
  }
}

export function meetsScoreCondition(
  score: number,
  { operator, limit }: ScoreCondition,
) {
  return comparisons[operator](score, limit)
}
