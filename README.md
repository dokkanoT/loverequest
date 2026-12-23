# loverequest

デートをPull requestに見立てて、計画と記録をまとめるWebアプリ。

- 仕様: [docs/spec.md](docs/spec.md)
- 開発の進め方: [docs/development.md](docs/development.md)

## 手元で動かす

pnpmとDockerを使う。Node.jsは、決めた版を `pnpm install` がこのプロジェクトの中に入れる。

```bash
pnpm install
cp .env.example .env
docker compose up -d db
pnpm db:migrate
pnpm dev
```

`.env` の `BETTER_AUTH_SECRET` は空なので、`openssl rand -base64 32` で作った値を入れる。

http://localhost:3000 を開く。テストは `pnpm test`。開発用とは別のDBを使うので、開発用のデータは消えない。
