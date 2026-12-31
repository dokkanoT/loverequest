type PlannedStop = {
  place: string
  activity: string | null
  memo: string | null
}

// 全角と半角、大文字と小文字の違いで見落とさないようにする。
function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase()
}

// 文字が含まれるかだけを見る。「パクチー抜き」も、頼み忘れないように知らせる。
export function findDeniedWords(stops: PlannedStop[], dislikes: string[]) {
  // 同じ言葉は、別のデートのメモからも入る。2回知らせない。
  return [...new Set(dislikes)].flatMap((word) => {
    const places = stops
      .filter(({ place, activity, memo }) =>
        [place, activity, memo].some(
          (text) => text && normalize(text).includes(normalize(word)),
        ),
      )
      .map(({ place }) => place)

    return places.length > 0 ? [{ word, places }] : []
  })
}
