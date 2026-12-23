import { readEnvironment } from '@/environment'

// Next.jsが、サーバーの起動時に1回だけ呼ぶ。足りない環境変数に、使う前に気づくため。
export function register() {
  readEnvironment()
}
