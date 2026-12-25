import { sql } from 'drizzle-orm'
import { getDatabase } from '@/db/client'

// どの表もユーザーにつながっているので、ユーザーを消せば全部空になる。
export async function deleteEverything() {
  await getDatabase().execute(sql`TRUNCATE users CASCADE`)
}
