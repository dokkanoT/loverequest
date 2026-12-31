import type { OutingMemo } from '@/features/outings/hooks/use-outing'

export type NewMemo = Pick<OutingMemo, 'id' | 'kind' | 'content'>

export const memoKinds = [
  {
    kind: 'like',
    label: '好き',
    tag: 'allow',
    destination: 'README.md の Allowlist',
  },
  {
    kind: 'dislike',
    label: '苦手',
    tag: 'deny',
    destination: 'README.md の Denylist',
  },
  {
    kind: 'note',
    label: '近況',
    tag: 'log',
    destination: 'README.md の Changelog',
  },
  {
    kind: 'topic',
    label: '話したい',
    tag: 'discussion',
    destination: 'Issues の discussion',
  },
  {
    kind: 'place',
    label: '行きたい',
    tag: 'backlog',
    destination: 'Issues の backlog',
  },
  {
    kind: 'carryover',
    label: '次の対策',
    tag: 'fix',
    destination: '計画中のデートの Checks',
  },
] as const

// サーバーは同じidの2回目を無視する。書き直したのに無視されないよう、変えるたびに作り直す。
export function createMemo(kind: NewMemo['kind'], content = ''): NewMemo {
  return { id: crypto.randomUUID(), kind, content }
}
