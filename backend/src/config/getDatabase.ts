import { createDatabase } from './database.ts'

let client: ReturnType<typeof createDatabase>
export function getDatabase() {
  return client ??= createDatabase()
}
