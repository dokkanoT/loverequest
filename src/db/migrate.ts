import { fileURLToPath } from 'node:url'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Client } from 'pg'
// Node.jsが直接読むので、@/ を使わず拡張子まで書く。
import { readEnvironment } from '../environment.ts'

const client = new Client({
  connectionString: readEnvironment().DATABASE_URL,
})

await client.connect()

try {
  await migrate(drizzle({ client }), {
    migrationsFolder: fileURLToPath(new URL('./migrations', import.meta.url)),
  })
  console.log('マイグレーションを当てました')
} finally {
  await client.end()
}
