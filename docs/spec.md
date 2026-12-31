# loverequest 仕様書

最終更新: 2026-12-23

## 1. なにを作るか

デートの計画、記録、相手の情報を1か所で管理するWebアプリ。Obsidianでの手作業の管理を置き換える。

- **使う人:** 恋人がいる、セキュリティ・ネットワーク・DB・ソフトウェア系の学生エンジニア。付き合う前でも使える。
- **見せ方:** GitHub風。デートはPull request、記録はPostmortem、評価はCVSS風のスコア。
- **前提:** 1人で使う。相手には見せない。デート中と帰り道はスマホ、計画と振り返りはパソコン。
- **画面の見本:** キャンバス「デート管理アプリの画面」。上がスマホ、下がパソコン。

### なくしたい手間

1. 計画と記録に同じことを2回書く
2. 前回の対策を次のノートに書き写す
3. 相手の好みが過去の記録に散らばって探せない

### 作らないもの(初版)

複数人での共有、位置情報の自動記録、ネイティブアプリ。

## 2. 用語

| 画面の言葉 | 意味 | コード・DB |
| --- | --- | --- |
| Pull request | デート1回 | `outing` |
| Draft / Merged | 計画中 / 行ってきた | `status: 'draft' \| 'merged' \| 'closed'` |
| Closed | 中止 | 同上 |
| Commits | 当日の流れ | `outing_stop` |
| Postmortem | デートの記録 | `outing_record` |
| コミットする | 記録中に残す1行メモ。種類ごとに別の表へ入る | `outing_memo`(表はない) |
| DVSS | デートのスコア | `src/domain/dvss.ts` |
| README.md | 相手のページ | `partner`, `partner_fact` |
| Allowlist / Denylist / Changelog / TODO | 好き / 苦手 / 近況と気づき / まだ知らないこと | `kind: 'like' \| 'dislike' \| 'note' \| 'unknown'` |
| Checks | 前回からの対策と、このデートのやること | `outing_check` |
| Issues | 行きたい場所(backlog)、話したいこと(discussion) | `idea` |
| Attachments | 写真 | `photo` |
| unpushed commits | まだサーバーに送っていない記録 | `outbox` |

## 3. 技術スタック

| 役割 | 採用 | 確認した版(2026-12-23) |
| --- | --- | --- |
| 実行環境 | Node.js 26 LTS / pnpm | 26.15.1 / 12.30.1 |
| 言語 | TypeScript | 7.1.2 |
| 画面 | Next.js(App Router)+ React 19 | 16.5.3 |
| API | Hono + `@hono/vercel` | 4.13.27 / 1.0.1 |
| 入力チェック | Zod + `@hono/zod-validator` | 4.6.7 / 0.9.2 |
| データ取得 | TanStack Query + Hono RPC | 5.108.9 |
| 見た目 | `@primer/react`, `@primer/primitives`, `@primer/octicons-react` + CSS Modules | 38.50.0 / 11.10.1 / 19.44.0 |
| DB | PostgreSQL + `pg` | pg 8.23.1 |
| ORM | Drizzle(1.0 RCを固定) | 1.0.0-rc.6 |
| 認証 | Better Auth + `@better-auth/passkey` | 1.7.31 |
| オフライン | Serwist(`@serwist/turbopack`)+ `idb-keyval` + `@tanstack/react-query-persist-client` | 9.6.0 / 6.3.0 / 5.108.9 |
| 通知 | `web-push` | 4.0.0 |
| 整形・lint | Biome | 2.6.12 |
| 依存の向き | dependency-cruiser | 18.9.1 |
| テスト | Vitest / Playwright | 5.1.2 / 1.66.1 |

`package.json` には範囲(`^`)を付けず、版を固定する。

### 選んだ理由と捨てた案

- **Hono:** 触ってみたいから。5系は2026年12月に出たばかりで記事や例が少ないので、4系を使う。Next.jsの中に載せるので公開先は1つのまま。`src/server` は画面のコードを知らないので、あとで独立させられる。
- **Zod(Valibotではなく):** Better AuthもDrizzleもZodに対応していて、書き方が1つにそろう。
- **Primer(Tailwind + shadcn/uiではなく):** GitHub風にするなら本物の部品が早い。見た目のルールも1つになる。
- **`pg`(Neon専用ドライバではなく):** NeonでもDockerでも同じコードで動く。
- **写真の置き場所をDBにする(S3などではなく):** 11章を参照。
- **TerraformとRedis:** この規模では不要。

## 4. 構成

```
src/
  app/
    (main)/                 ログイン後の画面
    login/                  ログインと、初回の登録
    api/[[...route]]/route.ts   Honoにつなぐだけ
  features/
    login/  outings/  record/  readme/  ideas/  overview/
      components/  hooks/
  domain/                   dvss.ts, denylist.ts, contribution.ts
  server/
    app.ts                  ルートをつなぎ、AppTypeをexport
    auth.ts                 Better Authの設定、登録の制限
    middleware/             requireOwner, requireJobSecret
    routes/  services/  repositories/
  db/
    schema/  migrations/  migrate.ts  seed.ts
  offline/                  outbox.ts, sync.ts, service-worker.ts
  shared/                   api-client.ts など
  testing/                  テストだけで使うもの
  environment.ts            環境変数を確かめて読む
  instrumentation.ts        起動時に環境変数を確かめる
  proxy.ts                  ログインしていない人を /login へ案内する
e2e/                        Playwrightのテスト
```

```ts
// src/server/app.ts
const routes = new Hono()
  .basePath('/api')
  .route('/partners', partners)
  .route('/outings', outings)
  .route('/ideas', ideas)
  .route('/jobs', jobs)

export type AppType = typeof routes
```

## 5. データモデル

共通: `id uuid`、`user_id`、`created_at`、`updated_at`(timestamptz)を全テーブルに持つ。Better Authのテーブルは別に作られる。

### partners
| 列 | 型 | 備考 |
| --- | --- | --- |
| nickname | text | 本名を入れない案内を画面に出す |
| anniversary | date null | 記念日。付き合う前は空 |
| memo | text null | |
| next_number | int | `#6` などの採番用。初期値1 |

画面は1人分だけ作る。DBは複数人を持てる形にしておく。

### outings
| 列 | 型 | 備考 |
| --- | --- | --- |
| partner_id | uuid | |
| number | int | `(partner_id, number)` で一意。ideasと共通の連番 |
| title | text | |
| description | text null | |
| status | enum | draft / merged / closed |
| held_on | date null | 未定ならnull |
| area, meeting | text null | |
| budget_yen | int null | |
| is_group | boolean | 2人きりでない場合 |

### outing_stops
`outing_id`, `position int`, `time_label text null`(「13:00」「夕方」どちらも入る), `place`, `activity null`, `memo null`

計画をそのまま実績として直す。計画と実績で表を分けないのは、2回書く手間をなくすため。

### outing_records
outingsと1対1。Mergedのデートで、記録が確定していなければ(行がないか、下書きなら)「review required」。

| 列 | 型 | 備考 |
| --- | --- | --- |
| cost_yen | int null | |
| impression | text null | 所感 |
| fun, talk, closeness, next_plan, discovery, incident | `'N' \| 'L' \| 'H'` null | DVSSの6項目 |
| submitted_at | timestamptz null | nullなら下書き |

点数は保存しない。6項目から毎回計算する。1つでも空なら点数は出さない。一覧と詳細には、確定した記録の点数だけを出す。記録の画面では、書いている途中でも出す。

### partner_facts
`partner_id`, `kind`, `content`, `learned_on date null`, `source_outing_id null`

`learned_on` は、元のデートがない項目だけに入れる。元のデートがあれば、そのデートの日にちを見る。あとで日にちを直しても、ずれないようにするため。

「まだ知らないこと」がわかったら、`kind` を変えて `content` を書き直す。逆に、わかったことを「まだ知らないこと」には戻せない。1行メモで残したものが、元のデートの一覧から消えないようにするため。

日にちの新しい順に並べる。日にちがない項目は最後に置く。

### outing_checks
`partner_id`, `content`, `kind: 'carryover' | 'todo'`, `outing_id null`, `source_outing_id null`, `completed_at null`

- `carryover`(対策): `outing_id` は空。終わるまで、計画中のデート全部に出る。2つ並行して計画していても見落とさないため。行ってきたデートには出さない。
- `todo`(やること): `outing_id` 必須。そのデートだけに出る。終わっても、済んだ印を付けて残す。
- 対策は記録中の1行メモから増える。`POST /checks` で足せるのは、やることだけ。

### ideas
`partner_id`, `number`, `kind: 'place' | 'topic'`, `content`, `source_outing_id null`, `used_outing_id null`, `closed_at null`

`used_outing_id` は、「PRに入れる」で入れたデート。行きたい場所だけに入る。

### photos
| 列 | 型 | 備考 |
| --- | --- | --- |
| outing_id | uuid | |
| position | int | |
| width, height | int | |
| taken_on | date null | |

### photo_blobs
`photo_id`(主キー兼外部キー), `image bytea`, `thumbnail bytea`

中身を別の表に分けるのは、一覧のたびに画像まで読み込まないため。

### push_subscriptions
`endpoint` 一意, `p256dh`, `auth`

### notification_settings
ユーザーごとに1行。`is_outing_enabled`, `is_anniversary_enabled`, `is_review_enabled`。どれも標準はtrue

### reminder_deliveries
`kind`, `target_id`, `remind_on date`。3つの組で一意にして、同じ通知を2回送らない

## 6. API

すべて `/api` の下。`/api/auth/*` はBetter Auth、`/api/jobs/*` は合言葉、`/api/health` は誰でも呼べる。それ以外はログイン必須。

| メソッドとパス | 内容 |
| --- | --- |
| GET /health | アプリが動いているかの確認。ログイン不要なので、動いているかどうか以外は返さない |
| GET /overview | ホームに必要なものをまとめて返す |
| GET, POST /outings | 一覧、作成 |
| POST /outings/search | 検索。言葉がURLからサーバーの記録に残らないよう、本文で送る |
| GET, PATCH /outings/:number | 詳細、編集。GETは流れ、1行メモ、記録、Checks、流れに含まれる苦手な言葉も返す。記録がまだなら `record` がnull |
| PUT /outings/:number/stops | 流れを丸ごと置き換え |
| POST /outings/:number/ideas | 「PRに入れる」。行きたい場所を、流れの最後に足す |
| POST /outings/:number/merge, /close, /reopen | 状態の変更 |
| PUT /outings/:number/record | 記録を丸ごと保存。下の決まりのとおり |
| POST /outings/:number/record/submit | 記録の確定 |
| POST /outings/:number/commits | 記録中の1行メモ。下の表のとおり振り分ける |
| POST /partners | 呼び名の登録。初めて開いたときに1回だけ |
| GET, PATCH /partners/current | README。GETは項目も返す。呼び名が登録済みかを確かめるのにも使い、まだなら `partner` がnull |
| POST, PATCH, DELETE /facts/:id? | READMEの項目 |
| POST /outings/:number/photos | 写真の追加(1枚ずつ) |
| GET /photos/:id, /photos/:id/thumbnail | 画像を返す。ログイン必須 |
| DELETE /photos/:id | 写真の削除 |
| GET, POST, PATCH /ideas/:number? | Issues。GETは、閉じたものも返す。PATCHで直せるのは、中身と、閉じているかどうかだけ |
| POST, PATCH, DELETE /checks/:id? | Checks。読むのは `GET /outings/:number` から。PATCHで直せるのは、中身と、終わったかどうかだけ |
| GET, PATCH /settings/notifications | 通知の種類ごとのオンとオフ |
| GET /export | 全データをObsidian形式のMarkdownと写真(zip)で |
| GET /jobs/reminders | 通知の送信。冪等にする |

新しく作るものの `id` は**画面側で作ったUUID**を送る。同じ `id` が2回届いたら、2回目は何もせず成功を返す。電波が悪いときの送り直しで二重に登録しないため。

`#6` などの番号は、作成のときにサーバーが付ける。同時に作っても重ならないよう、相手の行をロックしてから次の番号を取る。トランザクションの範囲はserviceが決め、`src/server/repositories/run-in-transaction.ts` を通して使う。

エラーは `{ error: { code, message } }` にそろえる。思わぬエラーのログには、種類、番号、起きた場所だけを残す。他人のデータは403ではなく404。

### 記録の保存と確定

| デート | 保存 | 確定 |
| --- | --- | --- |
| Draft | できる。デート中に書き始められる | 断る。先にMergeする |
| Merged | できる | できる。先に1回は保存しておく |
| Closed | 断る | 断る |

- 記録は1つのデートに1つ。2台で書いたら、後から届いたほうを残す。`id` は最初に届いたものを使い続ける。
- DVSSの6項目に空があっても確定できる。
- 確定したあとも直せる。下書きには戻らない。
- もう確定していたら、デートの状態に関係なく、何もせず成功を返す。最初に確定した日時を残す。

### 1行メモの振り分け

| 選ぶもの | 保存先 |
| --- | --- |
| 好き / 苦手 / 近況 | `partner_facts`(like / dislike / note) |
| 話したい / 行きたい | `ideas`(topic / place) |
| 次の対策 | `outing_checks`(carryover) |

- どれも `source_outing_id` に元のデートを残す。
- 計画中でも、中止したデートでも足せる。デート中に書けるようにし、中止になったときに分かったことも残せるようにするため。

## 7. 画面

見本の画像は [screens/](screens/README.md)。

| URL | 画面 | 要点 |
| --- | --- | --- |
| `/login` | ログイン | ログインと、初回の登録。ログインしていなければ、どの画面からもここへ来る |
| `/` | Overview | 草、確定していない記録、次のデート、Checks |
| `/pulls` | デート一覧 | Open / Mergedの切り替え、検索 |
| `/pulls/new` | 作成 | タイトルだけでも作れる |
| `/pulls/:number` | 詳細 | Description、Commits、Checks、Merge |
| `/pulls/:number/edit` | 編集 | タイトル、日にち、集合、予算など |
| `/pulls/:number/commits` | 流れの編集 | 追加、削除、並べ替え |
| `/pulls/:number/postmortem` | 記録 | 1行メモ、写真、DVSS、金額、所感、未送信の件数 |
| `/readme` | 相手のページ | Allowlist、Denylist、Changelog、TODO |
| `/issues` | 行きたい場所、話したいこと | 「PRに入れる」で計画に追加 |
| `/settings` | 設定 | 呼び名、記念日、通知、パスキー、パスワード、書き出し、ログアウト |

- 先にスマホ(幅390px)を作り、広い画面で並べ替える。URLと部品は同じものを使い、パソコン専用のページは作らない。

| | スマホ | パソコン(幅1012px以上) |
| --- | --- | --- |
| メニュー | 画面の下 | ヘッダーの下のタブ。Settingsも並べる |
| Settingsへの入口 | ヘッダー左上のアイコン | タブ |
| 並べ方 | 1列 | 本文と右の列(280〜400px)。全体は最大1280px |
| 草 | 18週 | 53週 |
| デート一覧 | リスト | 表(日にち、場所、金額、DVSS) |
| 記録 | 縦に並べる | 左に1行メモ・写真・所感、右にDVSSと送信 |
| Issues | 1つのリスト | 行きたい場所と話したいことを2列 |
| ボタンの高さ | 44px以上 | 32px(Primerの標準) |
| 写真の追加 | 選ぶ | 選ぶ、またはドロップ |

- 1012pxはPrimerの `large` の境目。その間の幅では1列のまま中央に寄せる。
- 「次のデート」は、日付が今日以降で一番近いDraft。なければ日付未定のDraftのうち新しいもの。
- 一覧は日にちの新しい順。未定のものを先頭に置く。中止したデートは出さず、検索の `is:closed` で探す。
- 日にちが未定か、まだ先のままMergeするときは、行ってきた日を聞く。最初は今日を入れておく。
- MergedもClosedも、Reopenで計画中に戻せる。書いた記録は消さない。
- ClosedはReopenしてからMergeする。Mergedは直接Closeできない。
- 「今日」は端末の日付を使い、APIに送る。サーバーの時刻はUTCで、日本の朝は前の日になるため。
- 検索は `is:open` `is:merged` `is:draft` `is:closed` `score:>=7.0` と、ふつうの言葉。言葉はタイトル、場所、メモ、所感から探す。
- `score:` には `>=` `>` `<=` `<` が使える。記号がなければ、同じ点数だけを探す。2つ書けば範囲になる。確定した記録の点数だけを見る。読めない書き方は、ふつうの言葉として探す。
- Checksが残っていてもMergeはできる。
- 「PRに入れる」は、計画中のデートを選び、流れの最後に場所として足す。入れただけではIssueを閉じず、Mergeしたときに閉じる。中止になっても、行きたい場所が一覧に残るようにするため。
- Mergeで閉じるのは、流れにその場所の名前が残っているものだけ。計画の途中で外した場所を、行ったことにしないため。
- MergedをReopenすると、そのデートに入れてある行きたい場所も開き直す。間違えてMergeしたときに、行っていない場所が閉じたまま残らないようにするため。Mergeの前に自分で閉じたものも開く。
- 話したいことは「PRに入れる」の対象にしない。話したらCloseする。流れは場所の並びで、話題はどのデートで話してもよいため。
- **草の濃さ:** デートなし0、記録なし・None・Low 1、Medium 2、High 3、Critical 4。同じ日に複数あれば濃いほう。
- **Denylistとの照合:** 苦手な言葉が「流れ」の文字に含まれるかだけを見る。含まれたら黄色で知らせる。「カレーにはパクチーが入る」のような推測はしない。「パクチー抜き」も、頼み忘れないように知らせる。知らせるのは計画中のデートだけ。

## 8. DVSS 1.0(Date Vibe Scoring System)

採点するのは**デートであって、相手ではない**。CVSSと逆で、高いほど良い。

| 記号 | 項目 | N | L | H |
| --- | --- | --- | --- | --- |
| F | 楽しさ | 0 | 1.5 | 3.0 |
| T | 会話 | 0 | 1.25 | 2.5 |
| C | 距離感 | 0 | 1.0 | 2.0 |
| N | 次の約束 | 0 | 0.75 | 1.5 |
| K | 発見 | 0 | 0.5 | 1.0 |
| I | 障害 | 0 | -1.25 | -2.5 |

点数 = 合計を小数第1位に切り上げ、0未満は0。小数の誤差を避けるため、100倍した整数で計算する。

| 段階 | 点数 |
| --- | --- |
| None | 0.0 |
| Low | 0.1〜3.9 |
| Medium | 4.0〜6.9 |
| High | 7.0〜8.9 |
| Critical | 9.0〜10.0 |

ベクター文字列の順番は F, T, C, N, K, I で固定。

テストに使う例:

| ベクター | 結果 |
| --- | --- |
| `DVSS:1.0/F:H/T:H/C:H/N:H/K:H/I:N` | 10.0 Critical |
| `DVSS:1.0/F:H/T:H/C:L/N:H/K:H/I:N` | 9.0 Critical |
| `DVSS:1.0/F:H/T:H/C:L/N:L/K:H/I:N` | 8.3 High |
| `DVSS:1.0/F:L/T:L/C:N/N:N/K:L/I:H` | 0.8 Low |
| `DVSS:1.0/F:N/T:N/C:N/N:N/K:N/I:H` | 0.0 None |

全729通りで0〜10に収まることもテストする。

## 9. 認証・認可・プライバシー

- メールアドレス + パスワード。登録できるのは `OWNER_EMAIL` と一致するアドレスだけ。サーバー側で弾く。
- ログイン後にパスキーを登録できる。パスキーはHTTPSかlocalhostでしか動かないので、パスワードも残す。
- `requireOwner` で確認した `userId` をserviceとrepositoryに渡す。
- **自動ロックや自動ログアウトは付けない。** 覗き見は使う人が気をつける。ログインは30日保ち、使うたびに延ばす。
- オフライン対応のため、データの一部は端末のIndexedDBとキャッシュに残る。設定画面のログアウトで全部消す。未送信の記録があるときは、消す前に確かめる。
- 通知の文面に、相手の名前、場所、内容を入れない。種類に関係なく「未完了のチェックがあります」の1文だけにする。
- ホーム画面での名前とアイコンは、デートと分からないものにする。GitHubのロゴと名前は使わない。
- 検索エンジンに載せない(`robots: noindex`)。

## 10. オフライン

デート中や帰り道に、圏外でも見られて書けることが目的。GitHub風に、端末への保存を**commit**、サーバーへの送信を**push**と呼ぶ。

### できること

| 圏外でできる | つながってから |
| --- | --- |
| 次のデートと直近20件、README、Issuesを見る | 検索、それより古いデート |
| 1行メモ、DVSS、金額、所感、写真 | デートの新規作成 |
| Checksを付ける、Merge | 設定、書き出し |

### 仕組み

1. **画面:** Serwistのservice workerが画面の部品をキャッシュする。HTMLには個人のデータを入れず、データは必ずAPIから取る。
2. **見る:** TanStack Queryの中身をIndexedDBに保存する。これは消えてもよいキャッシュとして扱う。
3. **書く:** 書き込みはIndexedDBの `outbox` に入れてから送る。**つながっているときも同じ道を通す。** 圏外用の別処理を作らない。

```
書く → outboxに保存(画面にはすぐ出す) → 古い順に1件ずつ送る → 成功したらoutboxから消す
```

- 送るきっかけは、書いた直後、アプリを開いたとき、`online` イベント。画面を閉じている間の同期は当てにしない。
- 写真の中身もIndexedDBに置く。
- TanStack Queryの「止まったmutationの再開」は使わない。キャッシュの期限切れや版の切り替えで、未送信の記録ごと消えるため。
- 最初に書いたときに `navigator.storage.persist()` を呼び、端末に消されにくくする。
- 同じものを2台で直したら、後から届いたほうを残す。1人で使うので、統合の画面は作らない。

| 送信の結果 | 動き |
| --- | --- |
| 通信できない、5xx | 残しておき、次のきっかけで送り直す |
| 401 | 止めて、ログインを促す。outboxは消さない |
| その他の4xx | 「push rejected」と出し、直すか捨てるかを選べるようにする。後ろの記録は続けて送る |

未送信があるときは `Your branch is ahead of 'origin/main' by 2 commits.` と出す。

## 11. 写真

- 1回のデートに20枚まで。
- 送る前に画面側で長辺1600pxのJPEGに変換し、320pxの縮小版も作る。変換すると**撮影場所などの情報(EXIF)が消える**。向きは変換時に直しておく。
- 1枚2MBまで。サーバーでも大きさと、本当にJPEGかを確かめる。Vercelが受け取れるのは4.5MBまで。
- 一覧と記録画面は縮小版だけを読む。画像は `Cache-Control: private, max-age=31536000, immutable`。

**置き場所はPostgreSQL。** 理由は3つ。

1. 自分用でも配布用でも同じコードで動き、サービスもコンテナも増えない。
2. 写真も同じログイン確認を通る。公開URLができない。
3. `pg_dump` だけで、写真ごとバックアップできる。

弱点は容量。Neonの無料枠は1GBで、1枚0.4MBなら2,000枚強が目安。足りなくなったら `photo_repository` の中だけをS3互換のストレージに差し替える。

## 12. 定期ジョブ

`GET /api/jobs/reminders` を1日1回、日本時間の夜に呼ぶ。`Authorization: Bearer <CRON_SECRET>` がなければ401。

知らせるもの: 明日のデート、明日の記念日、終わって1日以上たった確定していない記録。

Vercelの無料枠は1日1回までで、指定した時刻から最大1時間ずれる。二重に呼ばれても1回しか送らないよう、`reminder_deliveries` に先に書き込めたときだけ送る。

## 13. 動かし方

| | 自分用 | 配布用 |
| --- | --- | --- |
| アプリ | Vercel | `web` |
| DB | Neon | `db` |
| マイグレーション | GitHub Actions | `migrate`(終わってから `web` が起動) |
| 定期ジョブ | Vercel Cron | `cron`(HTTPで叩くだけ) |
| バックアップ | Markdownの書き出し | 同左 + `pg_dump` / `pg_restore` の手順 |

- `web` と `migrate` は同じイメージで、起動コマンドだけ違う。Next.jsは `output: 'standalone'`。
- イメージはGHCRに、amd64とarm64の両方を置く。
- 配布用の手順は「`compose.yaml` と `.env.example` を取ってきて、`.env` を書いて、`docker compose up -d`」の3つで終わること。

### 環境変数

| 名前 | 内容 |
| --- | --- |
| DATABASE_URL | PostgreSQLの接続先 |
| BETTER_AUTH_SECRET | セッション用の秘密の値 |
| BETTER_AUTH_URL | 公開URL |
| OWNER_EMAIL | 登録を許すメールアドレス |
| CRON_SECRET | 定期ジョブの合言葉 |
| OLLAMA_URL | LLMレビュー用。空なら機能を出さない。Vercelでは空にする |
| LLM_MODEL | 同上。例: `gemma4:12b` |
| VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY | 通知用。空なら通知を使わない |

起動時にZodで確かめ、足りなければ名前を出して止まる。

## 14. CI/CD

- **PRごと:** `pnpm check` → Vitest → マイグレーションを空のDBに当てる → Playwright
- **PRごとの確認用ページ:** 使わない。Vercelが自動で作るが、URLが毎回変わってログインできないため。画面は手元とPlaywrightで確かめる。**本番のDBにはつながない。**
- **main:** マイグレーション → Vercelが自動で公開
  - マイグレーションはGitHub Actionsの `migrate` ジョブが当てる。接続先は、`main` からしか読めないGitHubのEnvironment `production` に置く
  - VercelのDeployment Checksで `migrate` を必須にし、終わるまで公開を待たせる
  - 待っている間は、新しい表を前の版のアプリが使う。**前の版が動かなくなる変更(列の削除や改名など)は、使うのをやめるPRと、消すPRに分ける**
  - 失敗したときにログへ出すのは、SQLとエラーの番号だけ。リポジトリが公開なので、ログも誰でも読める
- **タグ `v*`:** イメージを作ってGHCRに置く

Playwrightで守る流れ: ログイン → デートを作る → Merge → 記録を書く → READMEと次のデートのChecksに反映される。もう1本、通信を切って記録を書き、戻したら1回だけ登録されること。

## 15. 作る順番

1つの段階が1つ以上のPR。前の段階が動いてから次へ進む。進め方は [development.md](development.md)。

早く本物の記録をためたいので、5までを先に終わらせ、6でObsidianから乗り換える。

1. **土台:** Next.js + Hono + Primerで空の画面、`/api/health`、CI、`docker compose up -d db`。空のままVercelに公開する
2. **DBと認証:** スキーマ、マイグレーション、シード、`OWNER_EMAIL` での登録制限
3. **デート:** 一覧、作成、詳細、流れの編集、Merge
4. **記録:** DVSS(テストから書く)、1行メモの振り分け。`id` は最初から画面側で作る
5. **README・Issues・Checks:** 対策の持ち越し、Denylistとの照合
6. **引っ越し:** Obsidianのノートを取り込むスクリプト。ノート自体はリポジトリに入れない。**ここから自分で使い始める**
7. **Overview:** 草、次のデート、確定していない記録の知らせ
8. **写真:** 変換、アップロード、表示
9. **オフライン:** 最初にSerwistとNext.js 16の組み合わせを小さく試し、動くのを見てからoutboxを作る
10. **仕上げ:** ホーム画面への追加、通知、パスキー、Settings、書き出し
11. **配布:** イメージ、`compose.yaml`、バックアップの手順、README。ここまでが初版
12. **LLMレビュー:** 16章
13. **重複Issueの検出:** 17章
14. **類似インシデント:** 17章。記録が30回くらいたまってから

3〜8の各段階で、スマホとパソコンの両方の並びまで作る。後からまとめて直さない。

## 16. LLMレビュー

たまった記録をLLMに読ませ、次のデートの対策を提案させる。初版には入れない。

### ベクトル化はしない

記録は1回あたり約700文字で、100回分でも約7万文字。ローカルのLLMは一度に読める量が少ないので、直近の記録だけ渡す。どれを読ませるかはSQLで選べる(直近の記録、README、残っているChecks、次のデートの計画)。似た記録を意味で探す機能は、17章で別に作る。

### どのLLMに読ませるか

**ローカルのOllamaだけにする。** 外部のAPIには送らない。2026-12-23に `scripts/try-review.sh` で本物の記録を読ませ、使えそうな提案が返った。まだ1回だけなので、記録が増えたらもう一度確かめる。

- Vercelからは自宅のOllamaを呼べない。パソコンでアプリを動かし、`DATABASE_URL` を同じNeonに向ける。選んだ対策はDBに入るので、スマホでも見られる。
- 記録そのものはNeonにある。手元だけで完結するのは、DBもローカルに置いたとき。
- MacのDocker DesktopではGPUを使えない。OllamaはDockerに入れず、Macに直接入れる。
- Ollamaが一度に読む量は標準で4,096トークンしかなく、記録が途中で切れる。`num_ctx` を必ず指定する。
- Ollamaのクラウドのモデルは使わない。アプリの設定で `Cloud` を切るか、`OLLAMA_NO_CLOUD=1` で止める。
- モデルは `gemma4:12b`(約8GB)。自分用のMacがメモリ16GBのため。質が落ちてきたら `qwen3.5:9b` と比べる。32GBあるなら `gemma4:26b`(約19GB)。

記録が増えて質が足りなくなったら、Gemini APIの有料枠を足すことを考える。外部に送ることになるので、そのときに保存期間と条件を調べ直して決める。

### 送るときの決まり

相手本人は、自分の情報をLLMに読ませていることを知らない。だから、手元で動かすときも次を守る。

1. **標準ではオフ。** `OLLAMA_URL` が空なら機能ごと画面に出さない。
2. **ボタンを押したときだけ送る。** 定期ジョブからは呼ばない。
3. **送る全文を先に見せる。** 項目ごとに外せる。
4. 呼び名は「相手」に置き換える。写真、所感、記念日は標準で外す。
5. `partner_facts` と `ideas` に `is_llm_excluded boolean` を持たせ、打ち明け話などに印を付けられるようにする。印の付いた項目は、送る前の画面でも選べない。
6. 送った文と返ってきた文をサーバーのログに残さない。DBに残すのは提案だけ。

### 流れ

`POST /reviews/preview`(送る文を作って返す)→ 画面で確かめる → `POST /reviews`(送る)→ 提案が最大5件返る → 選んだものだけ `outing_checks` に入る

- 返事の形はZodで決め、構造化出力で受け取る。1件は「対策」「理由」「元になったデートの番号」。
- 元になったデートの番号が実在しなければ、その提案は捨てる。
- 断られた、途中で切れた、形が合わないときは、提案なしとして扱う。
- 提案は `review_suggestions`(対策、理由、元のデート、`status: 'proposed' | 'accepted' | 'rejected'`)に残す。どれを採ったかが、あとで指示文を直すときの材料になる。
- 提案は対策だけ。相手の気持ちの推測や、相手の採点はさせない。
- 呼び出しの口は1つにする。`src/server/llm/suggest_checks.ts` だけがOllamaを知っている。serviceは `suggestChecks(prompt)` を呼ぶだけ。
- SDKは `ollama`(0.6.4、2026-12-23の確認)。構造化出力の書き方は、入れた版の型定義に合わせる。

## 17. 似たものを探す(ベクトル)

言葉は違うが意味が近いものを、`pgvector` で探す。初版のあとに作る。

| 機能 | 出る場所 | 比べるもの |
| --- | --- | --- |
| 重複Issueの検出 | Issueの行に `possible duplicate of #9` | 開いているIssue同士。同じ `kind` の中だけ |
| 類似インシデント | PR詳細に、似た過去のデート3件とその対策 | 計画(説明と流れ)と、過去のデート(流れと所感) |

- **好き嫌いの判定には使わない。** 「パクチーが好き」と「パクチーが苦手」は近いと出やすい。Denylistとの照合は文字の比較のままにする。
- ベクトルはMacのOllamaで作る(`embeddinggemma`、768次元)。`pnpm embeddings:update` を手で動かし、増えたものと変わったものだけ作る。中身を外部のAPIに送らない。
- スマホやVercelでは、できているベクトルをDBで比べるだけ。まだ作っていないものは何も出さない。
- 専用のインデックス(HNSWなど)は作らない。この件数なら全部比べても速く、結果も正確。
- 「似ている」とする境目の値はコードの1か所に置き、使いながら直す。重複でないと答えた組は覚えておき、二度と出さない。
- DockerのDBは `pgvector` 入りのイメージを使う。`CREATE EXTENSION vector` はマイグレーションに入れる。

### embeddings
`target_type: 'idea' | 'outing'`, `target_id`, `model`, `content_hash`, `embedding vector(768)`。`(target_type, target_id, model)` で一意

`content_hash` が今の中身と違えば作り直す。モデルを変えたら全部作り直す。違うモデルのベクトル同士は比べられない。

## 18. まだ決めていないこと

- ライセンス(配布するなら必要)
- ホーム画面での表示名
- 通知を送る時刻
