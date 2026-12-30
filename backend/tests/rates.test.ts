import { afterEach, expect, test, vi } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.ts'
import { getDatabase } from '../src/config/getDatabase.ts'
import { refreshRates } from '../src/modules/rates/refreshRates.ts'
import { rateHistory } from '../src/modules/rates/rateHistory.ts'
import { useDatabase } from './useDatabase.ts'

useDatabase(49331)
afterEach(() => { vi.unstubAllGlobals() })

const primary = ['EUR','ARS','BRL'].map(quote => ({ quote, base: 'USD', rate: 1.23456789, date: '2025-01-05' }))
const secondary = { base_code: 'USD', result: 'success', time_last_update_unix: 1736121600,
  rates: { EUR: 0.9, ARS: 1001.5, BRL: 5.2 } }

test('rutas privadas', async () => {
  await request(app).get('/api/v1/rates/history').expect(401)
  await request(app).post('/api/v1/rates/refresh').expect(401)
})

test('caída sin historial, principal, respaldo y recuperación con fecha original', async () => {
  const fetchMock = vi.fn().mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch', fetchMock)
  expect(await refreshRates()).toBeNull()
  expect(await rateHistory()).toEqual([])
  fetchMock.mockClear().mockResolvedValueOnce(Response.json(primary))
  const [a,b] = await Promise.all([refreshRates(),refreshRates()])
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(a).toEqual(b)
  expect(a?.source.name).toBe('Frankfurter')
  expect(a?.quotes).toHaveLength(3)
  expect(a?.quotes[0].rate).toBe('1.23456789')
  fetchMock.mockResolvedValueOnce(Response.json(primary.slice(1))).mockResolvedValueOnce(Response.json(secondary))
  const backup = await refreshRates()
  expect(backup?.source.name).toBe('ExchangeRate-API')
  expect(backup?.quotes[0]).toEqual({ currency: 'ARS', rate: '1001.5', date: '2025-01-06' })
  expect(await refreshRates()).toEqual({ ...backup, historical: true })
  expect(await rateHistory()).toHaveLength(2)
  expect(await getDatabase().rate.count()).toBe(6)
}, 15000)
