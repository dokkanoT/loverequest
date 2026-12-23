#!/bin/bash
# Claude Codeが終わる前に pnpm check を走らせ、落ちたら1回だけ知らせる。
set -uo pipefail

# 知らせたあとの2回目は止めない。人の書きかけが原因だと、いつまでも終われないため。
if [ "$(jq -r '.stop_hook_active')" = "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" || exit 0

if ! output="$(pnpm check 2>&1)"; then
  {
    echo "pnpm check が落ちた。自分の変更が原因なら直す。"
    echo "人が書いている途中のファイルが原因なら、直さずに場所と理由だけを伝える。"
    echo "$output" | tail -n 60
  } >&2
  # 終了コード2にすると、上の文がClaude Codeに届く。
  exit 2
fi
