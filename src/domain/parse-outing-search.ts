import {
  parseScoreCondition,
  type ScoreCondition,
} from '@/domain/score-condition'

type SearchedStatus = 'draft' | 'merged' | 'closed'

// 計画中のデートは、GitHubに合わせて is:open でも探せるようにする。
const statusesByQualifier = new Map<string, SearchedStatus>([
  ['is:open', 'draft'],
  ['is:draft', 'draft'],
  ['is:merged', 'merged'],
  ['is:closed', 'closed'],
])

export function parseOutingSearch(search: string) {
  const statuses: SearchedStatus[] = []
  const scoreConditions: ScoreCondition[] = []
  const words: string[] = []

  // \s は、全角の空白も含む。
  for (const term of search.split(/\s+/).filter(Boolean)) {
    const status = statusesByQualifier.get(term.toLowerCase())
    const scoreCondition = parseScoreCondition(term)

    if (status) {
      statuses.push(status)
    } else if (scoreCondition) {
      scoreConditions.push(scoreCondition)
    } else {
      words.push(term)
    }
  }

  return { statuses, scoreConditions, words }
}
