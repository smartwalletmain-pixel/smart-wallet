import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { transferInternal } from '../src/modules/transactions/transferInternal.ts'
import { getDatabase } from '../src/config/getDatabase.ts'
import { ensurePrimary } from '../src/modules/wallets/ensurePrimary.ts'
import { useDatabase } from './useDatabase.ts'

// Sólo una base local exclusiva con migraciones aplicadas admite conexiones paralelas.
const url = process.env.TEST_POSTGRES_URL
if (url) {
  const parsed = new URL(url)
  if (parsed.hostname !== '127.0.0.1' || !/^\/integrity_[a-z0-9]+$/.test(parsed.pathname))
    throw new Error('Se requiere una base local exclusiva de pruebas')
  beforeAll(() => { vi.stubEnv('DATABASE_URL', url) })
  afterAll(async () => { await getDatabase().$disconnect(); vi.unstubAllEnvs() })
} else useDatabase(49330)

async function account(country = 'AR') {
  const db = getDatabase()
  const id = randomUUID()
  await db.user.create({ data: { id, country_code: country, first_name: 'Ana', last_name: 'Test',
    document_type: 'DEMO', document_number: id.slice(0, 12), email: id + '@example.com',
    password_hash: 'unused', status: 'ACTIVE', email_verified: true } })
  await db.$transaction(tx => ensurePrimary(tx, id))
  return db.wallet.findFirstOrThrow({ where: { user_id: id } })
}
async function pair(country = 'AR') {
  const a = await account()
  const b = await account(country)
  const body = { source: a.id, destination: b.id, amount: '12.34', key: randomUUID() }
  const pay = (overrides = {}) => transferInternal(a.user_id, { ...body, ...overrides })
  const balances = async () => {
    const rows = await getDatabase().wallet.findMany({ where: { id: { in: [a.id,b.id] } } })
    return [a,b].map(w => rows.find(r => r.id === w.id)!.balance.toFixed(2))
  }
  return { a, b, body, pay, balances }
}

test('dos movimientos exactos, un comprobante y reintentos sin duplicar', async () => {
  const { pay, balances, a, b } = await pair()
  const id = await pay()
  expect(await pay()).toBe(id)
  await expect(pay({ amount: '12.35' })).rejects.toThrow('IDEMPOTENCY_CONFLICT')
  expect(await balances()).toEqual(['987.66','1012.34'])
  const db = getDatabase()
  const rows = await db.movement.findMany({ where: { transaction_id: id } })
  expect(rows).toHaveLength(2)
  expect(rows).toEqual(expect.arrayContaining([
    expect.objectContaining({ wallet_id: a.id, direction: 'DEBIT' }),
    expect.objectContaining({ wallet_id: b.id, direction: 'CREDIT' }),
  ]))
  expect(await db.transfer.findUnique({ where: { transaction_id: id } }))
    .toMatchObject({ sender_cvu: a.cvu, recipient_account: b.cvu })
})
test('un crédito que excede la precisión revierte el débito y todo su registro', async () => {
  const { a, b, pay, balances } = await pair()
  const db = getDatabase()
  await db.wallet.update({ where: { id: b.id }, data: { balance: '999999999999999999.99' } })
  await expect(pay()).rejects.toMatchObject({ code: 'P2020' })
  expect(await balances()).toEqual(['1000.00','999999999999999999.99'])
  expect(await db.transaction.count({ where: { initiated_by: a.user_id, type: 'TRANSFER' } })).toBe(0)
  expect(await db.movement.count({ where: { wallet_id: a.id } })).toBe(1)
})
test('rechaza saldos insuficientes, billeteras ajenas, bloqueos e importes inválidos', async () => {
  const { a, b, body, pay, balances } = await pair()
  for (const amount of ['0','-1','0.001','1000.01','1e2','NaN']) await expect(pay({ amount })).rejects.toThrow()
  await expect(transferInternal(b.user_id, body)).rejects.toThrow('INVALID_WALLETS')
  await expect(pay({ destination: a.id })).rejects.toThrow('INVALID_TRANSFER')
  await getDatabase().wallet.update({ where: { id: b.id }, data: { status: 'BLOCKED' } })
  await expect(pay()).rejects.toThrow('INVALID_WALLETS')
  expect(await balances()).toEqual(['1000.00','1000.00'])
})
test('rechaza moneda distinta', async () => {
  const { pay } = await pair('US')
  await expect(pay()).rejects.toThrow('INVALID_WALLETS')
})
test.runIf(url)('dos débitos simultáneos no sobregiran el saldo', async () => {
  const { pay, balances } = await pair()
  const results = await Promise.allSettled([pay({ amount: '700' }), pay({ amount: '700', key: randomUUID() })])
  expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1)
  expect(results.find(r => r.status === 'rejected')?.reason.message).toBe('BALANCE_UNAVAILABLE')
  expect(await balances()).toEqual(['300.00','1700.00'])
})
test.runIf(url)('reintentos concurrentes y transferencias opuestas', async () => {
  const { a,b,pay,balances } = await pair()
  const ids = await Promise.all([pay(),pay(),pay(),pay()])
  expect(new Set(ids).size).toBe(1)
  expect(await balances()).toEqual(['987.66','1012.34'])
  await Promise.all([pay({ key: randomUUID() }), transferInternal(b.user_id,
    { source: b.id, destination: a.id, key: randomUUID(), amount: '24.68' })])
  expect(await balances()).toEqual(['1000.00','1000.00'])
})
