// Node.jsが直接読むので、@/ を使わず拡張子まで書く。
import { readDatabaseEnvironment } from '../environment.ts'
import { applyMigrations } from './apply-migrations.ts'

await applyMigrations(readDatabaseEnvironment().DATABASE_URL)
console.log('マイグレーションを当てました')
