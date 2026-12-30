import { expect, test } from 'vitest'
import { hashSecret } from '../src/modules/auth/hashSecret.ts'
import request from 'supertest'
import { app } from '../src/app.ts'
import { getDatabase } from '../src/config/getDatabase.ts'
import { useDatabase } from './useDatabase.ts'

useDatabase(49329)
const data = { firstName: 'Ivo', lastName: 'Martínez', email: 'IVO@example.com',
  documentNumber: 'DEMO123', countryCode: 'AR', password: 'SoloDemo123' }
const post = (path: string, body: object) => request(app).post('/api/v1/auth/' + path).send(body)

test('billeteras privadas, saldo inicial único, moneda válida y sin duplicados', async () => {
  const account = async (country: string) => {
    const email = country.toLowerCase() + '@wallet.example'
    await getDatabase().user.create({ data: { first_name: 'Ana', last_name: 'Demo',
      email, password_hash: await hashSecret(data.password), country_code: country,
      document_type: 'DEMO', document_number: 'WALLET' + country, status: 'ACTIVE', email_verified: true } })
    const signIn = () => post('login', { email, password: data.password }).expect(200)
    await signIn()
    return (await signIn()).body.token
  }
  const path = '/api/v1/wallets'
  await request(app).get(path).expect(401)
  const token = await account('BR')
  const other = await account('AR')
  const list = () => request(app).get(path).auth(token, { type: 'bearer' }).expect(200)
  const create = (body: object) => request(app).post(path).auth(token, { type: 'bearer' }).send(body)
  const { wallets } = (await list()).body
  expect(wallets).toHaveLength(1)
  expect(wallets[0]).toMatchObject({ currency: 'BRL', balance: '1000.00', cvu: expect.stringMatching(/^\d{22}$/) })
  const movements = path + '/' + wallets[0].id + '/movements'
  await request(app).get(movements).auth(other, { type: 'bearer' }).expect(404)
  const history = await request(app).get(movements).auth(token, { type: 'bearer' }).expect(200)
  expect(history.body).toHaveLength(1)
  expect(history.body[0].amount).toBe('1000.00')
  await create({ country: 'US', currency: 'ARS' }).expect(422)
  await create({ country: 'ES', currency: 'EUR', balance: 1 }).expect(422)
  await create({ country: 'ES', currency: 'EUR' }).expect(201)
  await create({ country: 'DE', currency: 'EUR' }).expect(409)
  const result = (await list()).body
  expect(result.wallets[1]).toMatchObject({ balance: '0.00', currency: 'EUR', country: 'España' })
  expect(result.wallets[1].alias).not.toBe(wallets[0].alias)
  expect(result.wallets[1].cvu).not.toBe(wallets[0].cvu)
  expect(result.available.map((c: { currency_code: string }) => c.currency_code).sort()).toEqual(['ARS','USD'])
})
