// Node.jsが直接読むので、@/ を使わず拡張子まで書く。
import { readDatabaseEnvironment } from '../environment.ts'
import { applyMigrations } from './apply-migrations.ts'
import { describeMigrationError } from './describe-migration-error.ts'

const { DATABASE_URL } = readDatabaseEnvironment()

try {
  await applyMigrations(DATABASE_URL)
  console.log('マイグレーションを当てました')
} catch (error) {
  console.error(describeMigrationError(error))
  process.exitCode = 1
}
