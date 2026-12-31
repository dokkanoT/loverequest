export const ideaKinds = [
  {
    kind: 'place',
    title: '行きたい場所',
    label: 'backlog',
    labelVariant: 'done',
    placeholder: '例：プラネタリウム',
  },
  {
    kind: 'topic',
    title: '話したいこと',
    label: 'discussion',
    labelVariant: 'accent',
    placeholder: '例：最近見た映画',
  },
] as const

export type IdeaKind = (typeof ideaKinds)[number]
