# 画面の見本

並び、余白、情報の優先順位の見本。中身は全部架空。

- **文言と動きは [spec.md](../spec.md) が正。** 画像と食い違ったらspec.mdに合わせる。
- 色と大きさを画像から測らない。`@primer/react` の部品とPrimerの変数を使えば、近い見た目になる。
- 1ピクセルまで合わせなくていい。部品の標準の見た目を優先する。

| 画面 | URL | スマホ(390px) | パソコン(1280px) |
| --- | --- | --- | --- |
| Overview | `/` | [phone-overview](phone-overview.png) | [desktop-overview](desktop-overview.png) |
| デート一覧 | `/pulls` | [phone-pulls](phone-pulls.png) | [desktop-pulls](desktop-pulls.png) |
| デートの詳細 | `/pulls/:number` | [phone-pull](phone-pull.png) | [desktop-pull](desktop-pull.png) |
| 記録 | `/pulls/:number/postmortem` | [phone-postmortem](phone-postmortem.png) | [desktop-postmortem](desktop-postmortem.png) |
| 相手のページ | `/readme` | [phone-readme](phone-readme.png) | [desktop-readme](desktop-readme.png) |
| 行きたい場所、話したいこと | `/issues` | [phone-issues](phone-issues.png) | [desktop-issues](desktop-issues.png) |
| 設定 | `/settings` | なし。パソコン版を1列にする | [desktop-settings](desktop-settings.png) |
