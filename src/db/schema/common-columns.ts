import { uuid } from 'drizzle-orm/pg-core'
import { users } from './auth.ts'
import { timestamps } from './timestamps.ts'

export const commonColumns = {
  // 送り直しで二重に登録しないよう、idは画面側で作る。DBの初期値を付けないのは、渡し忘れに気づくため。
  id: uuid().primaryKey(),
  userId: uuid()
    .notNull()
    .references(() => users.id),
  ...timestamps,
}
