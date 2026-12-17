import { createDatabase } from './config/database.ts'

async function check() {
  const db = createDatabase()
  try {
    const rows = await db.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`
    if (rows[0]?.ok !== 1) throw new Error()
    console.log('PostgreSQL conectado. SELECT 1 correcto.')
  } finally {
    await db.$disconnect()
  }
}

check().catch(() => {
  console.error('No se pudo verificar PostgreSQL. Revisá DATABASE_URL y la red.')
  process.exitCode = 1
})
