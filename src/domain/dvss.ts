export const dvssLevels = ['N', 'L', 'H'] as const

export type DvssLevel = (typeof dvssLevels)[number]

export type DvssSeverity = 'None' | 'Low' | 'Medium' | 'High' | 'Critical'

export type DvssItemName =
  'fun' | 'talk' | 'closeness' | 'nextPlan' | 'discovery' | 'incident'

export type DvssValues = Record<DvssItemName, DvssLevel>

// まだ選んでいない項目は、nullになる。
export type DvssDraftValues = Record<DvssItemName, DvssLevel | null>

export type DvssResult = {
  score: number
  severity: DvssSeverity
  vector: string
}

type DvssItem = {
  name: DvssItemName
  letter: string
  points: Record<DvssLevel, number>
}

// 小数の誤差を避けるため、重みは100倍した整数で持つ。
// 並び順は、ベクター文字列の順番(F, T, C, N, K, I)。
export const dvssItems: readonly DvssItem[] = [
  { name: 'fun', letter: 'F', points: { N: 0, L: 150, H: 300 } },
  { name: 'talk', letter: 'T', points: { N: 0, L: 125, H: 250 } },
  { name: 'closeness', letter: 'C', points: { N: 0, L: 100, H: 200 } },
  { name: 'nextPlan', letter: 'N', points: { N: 0, L: 75, H: 150 } },
  { name: 'discovery', letter: 'K', points: { N: 0, L: 50, H: 100 } },
  { name: 'incident', letter: 'I', points: { N: 0, L: -125, H: -250 } },
]

export function calculateDvss(values: DvssDraftValues): DvssResult | null {
  if (!hasAllLevels(values)) {
    return null
  }

  let totalHundredths = 0

  for (const item of dvssItems) {
    totalHundredths += item.points[values[item.name]]
  }

  const clampedHundredths = Math.max(0, totalHundredths)
  const score = Math.ceil(clampedHundredths / 10) / 10

  return {
    score,
    severity: classifySeverity(score),
    vector: formatDvssVector(values),
  }
}

function hasAllLevels(values: DvssDraftValues): values is DvssValues {
  return dvssItems.every((item) => values[item.name] !== null)
}

function classifySeverity(score: number): DvssSeverity {
  if (score === 0) {
    return 'None'
  }
  if (score < 4) {
    return 'Low'
  }
  if (score < 7) {
    return 'Medium'
  }
  if (score < 9) {
    return 'High'
  }
  return 'Critical'
}

function formatDvssVector(values: DvssValues) {
  const parts = dvssItems.map((item) => `${item.letter}:${values[item.name]}`)

  return `DVSS:1.0/${parts.join('/')}`
}
