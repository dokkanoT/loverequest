// 並び順は、ベクター文字列の順番(F, T, C, N, K, I)。
export const dvssItems = [
  {
    name: 'fun',
    letter: 'F',
    label: '楽しさ',
    N: 'なし',
    L: '少し',
    H: '最高',
  },
  {
    name: 'talk',
    letter: 'T',
    label: '会話',
    N: 'なし',
    L: '少し',
    H: '弾んだ',
  },
  {
    name: 'closeness',
    letter: 'C',
    label: '距離感',
    N: 'なし',
    L: '少し',
    H: '近い',
  },
  {
    name: 'nextPlan',
    letter: 'N',
    label: '次の約束',
    N: 'なし',
    L: '話だけ',
    H: '決定',
  },
  {
    name: 'discovery',
    letter: 'K',
    label: '発見',
    N: 'なし',
    L: '少し',
    H: 'あり',
  },
  { name: 'incident', letter: 'I', label: '障害', N: 'なし', L: '小', H: '大' },
] as const
