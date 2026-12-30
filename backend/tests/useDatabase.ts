import { afterAll, beforeAll, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { getDatabase } from '../src/config/getDatabase.ts'

export function useDatabase(port: number) {
  const db = new PGlite()
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' })
  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres@127.0.0.1:' + port + '/postgres')
    for (const dir of readdirSync('prisma/migrations').filter(x => /^\d/.test(x)).sort())
      await db.exec(readFileSync('prisma/migrations/' + dir + '/migration.sql', 'utf8'))
    await server.start()
  }, 60000)
  afterAll(async () => {
    await getDatabase().$disconnect()
    await server.stop()
    await db.close()
    vi.unstubAllEnvs()
  })
}
