import { getDatabase } from '../../config/getDatabase.ts'
import type { Quote } from './quote.ts'

export async function saveBatch(provider: { name: string, website: string, priority: number },
  requested_at: Date, quotes?: Quote[]) {
  const db = getDatabase()
  const source = await db.provider.upsert({
    where: { name: provider.name }, create: provider, update: { website: provider.website },
  })
  return db.batch.create({ data: {
    provider_id: source.id, requested_at, status: quotes ? 'SUCCESS' : 'FAILED',
    error_code: quotes ? null : 'UNAVAILABLE_OR_INVALID',
    via_Rate_batch_id: quotes ? { createMany: { data: quotes.map(q => ({ ...q, base_code: 'USD' })) } } : undefined,
  } })
}
