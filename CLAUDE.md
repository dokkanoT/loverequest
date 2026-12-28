# loverequest

恋人(または好きな人)とのデートを、GitHubのPull requestに見立てて計画・記録するWebアプリ。
仕様は [docs/spec.md](docs/spec.md) が正。実装と食い違ったら、勝手に直さず先に確認する。

このプロジェクトのテーマは**可読性**。速さや賢さより、初めて読む人が迷わないことを優先する。

## 絶対に守ること

- **実在の人の情報をリポジトリに入れない。** シード、テスト、スクリーンショット、コミットメッセージ、Issueも含む。サンプルは架空の「とも」を使う。
- 相手の情報をログ、エラーメッセージ、通知、URLに出さない。端末に置くのはIndexedDBと画像のキャッシュだけ。
- 相手の情報を外部のAPIに送らない。LLMは手元のOllamaだけを使い、`docs/spec.md` 16章の決まりを守る。
- `.env` をコミットしない。項目を足したら `.env.example` も更新する。

## 層のルール

依存は上から下への一方通行。逆流と飛び越しはCI(dependency-cruiser)で落ちる。

```
app → features → (HTTP) → server/routes → server/services → server/repositories → db
```

| 層 | やること | やらないこと |
| --- | --- | --- |
| `src/app` | URLと画面の組み立て | データ取得、計算 |
| `src/features` | 部品、TanStack Queryのフック | `server` や `db` のimport(型 `AppType` だけ例外) |
| `src/server/routes` | 入力チェック、ログイン確認、HTTPステータス | 業務ルール、SQL |
| `src/server/auth.ts` | Better Authの設定、登録の制限。`routes` と `middleware` から使い、`db` に直接つなぐ | ほかの業務ルール |
| `src/server/services` | 業務ルール、トランザクションの範囲 | HonoのContextに触る |
| `src/server/repositories` | SQL | 判断 |
| `src/offline` | 未送信の記録の保存と送信。`features` から使う | 画面の部品 |
| `src/domain` | 純粋な計算(DVSSなど)。どの層から使ってもよい | 副作用、他の層のimport |

- 書き込みも読み取りもHonoのAPIを通す。**Server Actionsは使わない。** 入口を1つに保つため。
- 記録画面の書き込みは、つながっていても必ず `src/offline/outbox.ts` を通す。段階9で作るまでは、APIに直接送る。
- 新しく作るものの `id` は画面側で作り、サーバーは同じ `id` の2回目を成功扱いにする。
- repositoryの関数は必ず第1引数に `userId` を取り、WHEREに入れる。

## 書き方

- コードとDBの名前は `docs/spec.md` の用語表に合わせる。画面の「Pull request」はコードでは `outing`。GitHub用語は画面の文言だけに使う。
- デートを `date` と呼ばない。日付の `Date` と紛れる。
- 略語を作らない。関数は動詞で始める。真偽値は `is` / `has` で始める。
- コメントには「なぜ」だけを書く。
- 1ファイルに1つの主役。barrel file(まとめてre-exportするindex.ts)は作らない。
- 見た目は `@primer/react` を先に探す。なければCSS Modules + Primerの変数(`var(--fgColor-default)` など)。色やpxを直書きしない。
- 画面を作る前に [docs/screens/README.md](docs/screens/README.md) を読み、作る画面の画像だけを開く。
- 画面はスマホ幅から書き、1012px以上の並びをメディアクエリで足す。端末の種類で部品やページを分けない。

## 間違えやすいところ

- **Honoは4系。** 5系の書き方をしない。Next.jsとつなぐのは `hono/vercel`(非推奨)ではなく `@hono/vercel`。
- HonoのRPCは、ルートを `.get().post()` とつなげて書かないと型が画面に届かない。`app.route()` もつなげる。
- Drizzleは1.0のRCをバージョン固定で使う。リレーションはv2の書き方。
- 日付だけの値(`held_on`)は `YYYY-MM-DD` の文字列で扱う。`new Date('2027-01-05')` はUTCになり、1日ずれる。
- VercelかDockerかでコードを分岐しない。違いは環境変数だけ。

## コマンド

```
pnpm dev            開発サーバー(先に docker compose up -d db)
pnpm check          Biome + 型 + 依存の向き
pnpm test           Vitest(先に docker compose up -d db)
pnpm test:e2e       Playwright
pnpm db:generate    マイグレーションを作る
pnpm db:migrate     マイグレーションを当てる
pnpm db:seed        架空のデータを入れる
```

終わる前に `pnpm check` と `pnpm test` を通す。

## 進め方

詳しくは [docs/development.md](docs/development.md)。

- `docs/spec.md` 15章の段階を1つずつ進める。頼まれていない段階に手を出さない。
- 先に計画を見せ、認められてから書く。
- 1つのPRは差分400行までを目安にする。超えそうなら、分け方を先に相談する。
- `src/domain/dvss.ts` と最初のHonoのルートは人が書く。頼まれるまで代わりに書かない。
- 本番のDBと、実際のデートのノートを読まない。マージと公開は人がやる。
