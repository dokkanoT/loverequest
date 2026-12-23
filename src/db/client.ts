import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { readEnvironment } from '@/environment'

function createDatabase() {
  const pool = new Pool({ connectionString: readEnvironment().DATABASE_URL })
  return drizzle({ client: pool })
}

let database: ReturnType<typeof createDatabase> | undefined

// importしただけでは接続先を読まない。next build は、環境変数がない場所でも動かすため。
export function getDatabase() {
  database ??= createDatabase()
  return database
}
