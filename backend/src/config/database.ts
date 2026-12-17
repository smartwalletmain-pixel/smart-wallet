import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.ts'

export function createDatabase() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('Falta DATABASE_URL')
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 8000 })
  return new PrismaClient({ adapter })
}
