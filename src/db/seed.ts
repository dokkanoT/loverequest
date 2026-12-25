// Node.jsが直接読むので、@/ を使わず拡張子まで書く。
import { drizzle } from 'drizzle-orm/node-postgres'
import { Client } from 'pg'
import { readEnvironment } from '../environment.ts'
import { insertSampleData } from './sample-data.ts'

const { DATABASE_URL, OWNER_EMAIL } = readEnvironment()
const client = new Client({ connectionString: DATABASE_URL })
await client.connect()

try {
  await insertSampleData(drizzle({ client }), OWNER_EMAIL)
  console.log('架空の「とも」のデータを入れました')
} finally {
  await client.end()
}
