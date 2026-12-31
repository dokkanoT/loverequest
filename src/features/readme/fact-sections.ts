export const factSections = [
  {
    kind: 'like',
    title: 'Allowlist',
    note: '好き',
    placeholder: '例：ペンギン',
  },
  {
    kind: 'dislike',
    title: 'Denylist',
    note: '苦手',
    placeholder: '例：パクチー',
  },
  {
    kind: 'note',
    title: 'Changelog',
    note: '近況と気づき',
    placeholder: '例：星座の本を読み始めた',
  },
  {
    kind: 'unknown',
    title: 'TODO',
    note: 'まだ知らないこと',
    placeholder: '例：好きな映画',
  },
] as const

export type FactSection = (typeof factSections)[number]

// 分かったことは「まだ知らないこと」に戻せないので、選べるのは3つ。
export const knownKinds = [
  { kind: 'like', label: '好き' },
  { kind: 'dislike', label: '苦手' },
  { kind: 'note', label: '近況' },
] as const

export type KnownKind = (typeof knownKinds)[number]['kind']
