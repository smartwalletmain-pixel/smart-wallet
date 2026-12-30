import { getDatabase } from '../../config/getDatabase.ts'

export async function rateHistory(take = 30) {
  const batches = await getDatabase().$transaction(db => db.batch.findMany({
    where: { status: 'SUCCESS', via_Rate_batch_id: { some: { base_code: 'USD' } } },
    orderBy: [{ requested_at: 'desc' }, { id: 'desc' }], take,
    select: { requested_at: true, rel_provider_id: { select: { name: true, website: true } },
      via_Rate_batch_id: { where: { base_code: 'USD' }, orderBy: { quote_code: 'asc' },
        select: { quote_code: true, quoted_at: true, rate: true } } },
  }))
  return batches.map(batch => ({
    base: 'USD', source: batch.rel_provider_id, checkedAt: batch.requested_at,
    quotes: batch.via_Rate_batch_id.map(q => ({
      currency: q.quote_code, date: q.quoted_at.toISOString().slice(0, 10), rate: q.rate.toFixed(),
    })),
  }))
}
