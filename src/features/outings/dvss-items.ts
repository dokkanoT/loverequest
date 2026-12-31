import type { DvssItemName, DvssLevel } from '@/domain/dvss'

type DvssItemLabels = Record<'label' | DvssLevel, string>

export const dvssItemLabels: Record<DvssItemName, DvssItemLabels> = {
  fun: { label: '楽しさ', N: 'なし', L: '少し', H: '最高' },
  talk: { label: '会話', N: 'なし', L: '少し', H: '弾んだ' },
  closeness: { label: '距離感', N: 'なし', L: '少し', H: '近い' },
  nextPlan: { label: '次の約束', N: 'なし', L: '話だけ', H: '決定' },
  discovery: { label: '発見', N: 'なし', L: '少し', H: 'あり' },
  incident: { label: '障害', N: 'なし', L: '小', H: '大' },
}
