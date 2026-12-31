# loverequest とは？

恋人（または好きな人）とのデートを、GitHub の Pull request に見立てて計画・記録する Web アプリです。

例えば、次のデートを Draft の Pull request として作り、当日の流れを Commits に並べる。行ってきたら Merge して、帰り道にスマホで Postmortem（記録）を書く。そこで見つけた「次の対策」は、次のデートの Checks に自動で出てきます。

- 使う人：1 人だけ。相手には見せません
- 使う場面：デート中と帰り道はスマホ、計画と振り返りは PC

いまは作っている途中で、動くのは登録とログイン、デートの計画と記録、相手のページ、行きたい場所と話したいことの一覧、前回からの対策の持ち越しまでです（[いまの状態](#いまの状態)）。

### なくしたい手間

1. 計画と記録に、同じことを 2 回書く
2. 前回の対策を、次のノートに書き写す
3. 相手の好みが過去の記録に散らばっていて、探せない

## 画面の言葉

| 画面の言葉 | 意味 |
| --- | --- |
| Pull request | デート 1 回 |
| Draft / Merged / Closed | 計画中 / 行ってきた / 中止 |
| Commits | 当日の流れ |
| Postmortem | デートの記録 |
| DVSS | デートのスコア |
| README.md | 相手のページ（好き、苦手、近況、まだ知らないこと） |
| Checks | 前回からの対策と、このデートのやること |
| Issues | 行きたい場所、話したいこと |

画面の見本は [docs/screens/](docs/screens/README.md) にあります。中身は全部架空です。

## しくみ

### 層の分け方

```mermaid
flowchart LR
    A["app<br/>URL と画面の組み立て"] --> F["features<br/>部品とフック"]
    F -- "HTTP" --> R["server/routes<br/>入力チェック"]
    R --> S["server/services<br/>業務ルール"]
    S --> P["server/repositories<br/>SQL"]
    P --> D[("PostgreSQL")]
```

- 依存は左から右への一方通行です。逆流と飛び越しは、dependency-cruiser が CI で止めます
- 読み書きは全部 Hono の API を通します。入口を 1 つに保つため、Server Actions は使いません

### デートのスコア（DVSS）

脆弱性の評価に使う CVSS をまねた、Date Vibe Scoring System です。採点するのは**デートであって、相手ではありません**。CVSS と逆で、高いほど良いデートです。

| 記号 | 項目 | N | L | H |
| --- | --- | --- | --- | --- |
| F | 楽しさ | 0 | 1.5 | 3.0 |
| T | 会話 | 0 | 1.25 | 2.5 |
| C | 距離感 | 0 | 1.0 | 2.0 |
| N | 次の約束 | 0 | 0.75 | 1.5 |
| K | 発見 | 0 | 0.5 | 1.0 |
| I | 障害 | 0 | -1.25 | -2.5 |

点数は DB に保存せず、6 項目から毎回計算します。くわしい決まりは [docs/spec.md](docs/spec.md) の 8 章にあります。

### データの守り方

- 登録できるのは、環境変数 `OWNER_EMAIL` のアドレスだけです。サーバー側で弾きます
- `/api/health` と `/api/auth/*` のほかは、API に来るたびにログインを確かめます（[require-owner.ts](src/server/middleware/require-owner.ts)）
- [src/proxy.ts](src/proxy.ts) は、ログインしていない人を `/login` へ案内するだけです。データを守っているのは API のほうです
- 検索エンジンには載せません（`noindex`）
- 実在の人の情報は、このリポジトリに入れません。サンプルは全部、架空の「とも」です

## いまの状態

- [x] 土台（Next.js + Hono + Primer、CI、Vercel への公開）
- [x] DB と認証
- [x] デートの一覧、作成、詳細、Merge
- [x] 記録（DVSS、1 行メモ）
- [x] README・Issues・Checks
- [ ] Obsidian からの引っ越し
- [ ] Overview（草、次のデート、確定していない記録の知らせ）
- [ ] 写真
- [ ] オフライン
- [ ] 仕上げ（ホーム画面への追加、通知、パスキー、設定、書き出し）
- [ ] 配布用の Docker イメージ

このあとに足す予定のものは、[docs/spec.md](docs/spec.md) の 15 章にあります。

## 技術スタック

| 用途 | 使用技術 |
| --- | --- |
| 言語 | TypeScript 7 |
| 実行環境 | Node.js 26 |
| 画面 | Next.js 16（App Router）、React 19 |
| 見た目 | Primer（`@primer/react`、`@primer/octicons-react`）、CSS Modules |
| API | Hono 4 |
| データ取得 | TanStack Query 5、Hono RPC（API の型を、そのまま画面で使う） |
| 入力チェック | Zod 4 |
| 認証 | Better Auth（メール + パスワード） |
| DB | PostgreSQL 18、Drizzle ORM 1.0（RC） |
| テスト | Vitest、Playwright |
| 整形・lint | Biome |
| 依存の向き | dependency-cruiser |
| パッケージ管理 | pnpm |
| 手元の DB | Docker Compose |
| CI | GitHub Actions |
| ホスティング | Vercel（アプリ）、Neon（DB） |

いま使っているものだけを載せています。これから入れるもの、採用した理由と、捨てた案は [docs/spec.md](docs/spec.md) の 3 章にあります。

## 動かし方

pnpm と Docker を使います。Node.js は、決めた版を `pnpm install` がこのプロジェクトの中に入れます。

```bash
pnpm install
cp .env.example .env
```

`.env` に、次の値を入れます。

| 変数 | 中身 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL の接続先。手元で動かすなら、`.env.example` の値のまま使える |
| `BETTER_AUTH_SECRET` | ログインの署名に使う秘密の値。`openssl rand -base64 32` で作る |
| `BETTER_AUTH_URL` | ブラウザーで開くときの URL。手元なら `http://localhost:3000` |
| `OWNER_EMAIL` | 登録を許す、ただ 1 つのメールアドレス |

DB を立ち上げて表を作り、開発サーバーを動かします。

```bash
docker compose up -d db
pnpm db:migrate
pnpm dev
```

1. http://localhost:3000 を開くと、`/login` に移る
2. 「はじめて使うので、登録する」を押し、`OWNER_EMAIL` のアドレスで登録する
3. 架空のデータがほしいときは、`pnpm db:seed` を実行する

| コマンド | 内容 |
| --- | --- |
| `pnpm dev` | 開発サーバーを起動 |
| `pnpm build` | 本番用のビルド |
| `pnpm start` | ビルドしたものを起動 |
| `pnpm check` | Biome、型、依存の向きをまとめて確かめる |
| `pnpm format` | 書き方をそろえる |
| `pnpm test` | Vitest。先に DB を立ち上げておく |
| `pnpm test:e2e` | Playwright。本番用のビルドを、スマホと PC の幅で動かす |
| `pnpm db:generate` | 表の定義から、マイグレーションを作る |
| `pnpm db:migrate` | マイグレーションを当てる |
| `pnpm db:seed` | 架空の「とも」のデータを入れる。もうデータがあれば、何も入れずに止まる |

Playwright を使う前に 1 回だけ、専用のブラウザーを入れます。

```bash
pnpm exec playwright install --only-shell chromium
```

### 開発で気をつけること

- **テストで開発用のデータは消えません。** Vitest と Playwright は、それぞれ別の DB を毎回作り直して使います
- **本番の `DATABASE_URL` を `.env` に書きません。** 開発用の DB には、架空のデータだけを入れます
- **Hono は 4 系です。** 5 系の書き方をした記事と混ざらないようにします

## ディレクトリ構成

```
src/
  app/
    (main)/          ログイン後の画面
    login/           ログインと、初回の登録
    api/             Hono につなぐだけ
  features/
    login/           ログイン画面の部品
    navigation/      ヘッダーとメニュー
    outings/         デートの画面の部品
    partner/         相手の呼び名を聞く画面の部品
  domain/            純粋な計算（日にちの表示など）
  server/
    app.ts           ルートをつなぐ
    auth.ts          Better Auth の設定、登録の制限
    middleware/      ログインと入力の確認、エラーの返し方
    routes/          API の入口
    services/        業務ルール
    repositories/    SQL
  db/
    schema/          表の定義
    migrations/      マイグレーション（自動で作られる）
    sample-data.ts   架空のデータ
  shared/            画面をまたいで使うもの
  testing/           テストだけで使うもの
  environment.ts     環境変数を確かめて読む
  instrumentation.ts 起動時に環境変数を確かめる
  proxy.ts           ログインしていない人の案内
e2e/                 Playwright のテスト
docs/                仕様、開発の進め方、画面の見本
```

これから増えるものも含めた構成は、[docs/spec.md](docs/spec.md) の 4 章にあります。

## ドキュメント

- [docs/spec.md](docs/spec.md)：仕様。実装と食い違ったら、こちらが正しい
- [docs/development.md](docs/development.md)：開発の進め方
- [docs/screens/README.md](docs/screens/README.md)：画面の見本
- [CLAUDE.md](CLAUDE.md)：Claude Code への指示と、コードの書き方
