export const ideaKinds = [
  {
    kind: 'place',
    title: '行きたい場所',
    label: 'backlog',
    labelVariant: 'done',
  },
  {
    kind: 'topic',
    title: '話したいこと',
    label: 'discussion',
    labelVariant: 'accent',
  },
] as const

export type IdeaKind = (typeof ideaKinds)[number]
