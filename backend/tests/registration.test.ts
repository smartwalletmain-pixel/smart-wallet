import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { verify } from '@node-rs/argon2'
import { hashSecret } from '../src/modules/auth/hashSecret.ts'
import request from 'supertest'
import { app } from '../src/app.ts'
import { getDatabase } from '../src/config/getDatabase.ts'
import { sendVerification } from '../src/integrations/email/sendVerification.ts'

vi.mock('../src/integrations/email/sendVerification.ts', () => ({ sendVerification: vi.fn() }))
const mailbox = vi.mocked(sendVerification)
const db = new PGlite()
const server = new PGLiteSocketServer({ db, port: 49327, host: '127.0.0.1' })
const data = { firstName: 'Ivo', lastName: 'Martínez', email: 'IVO@example.com',
  documentNumber: 'DEMO123', countryCode: 'AR', password: 'SoloDemo123' }
const post = (path: string, body: object) => request(app).post('/api/v1/auth/' + path).send(body)

beforeAll(async () => {
  vi.stubEnv('AWS_REGION', 'us-east-1')
  vi.stubEnv('SES_FROM_EMAIL', 'demo@example.invalid')
  vi.stubEnv('DATABASE_URL', 'postgresql://postgres@127.0.0.1:49327/postgres')
  for (const dir of readdirSync('prisma/migrations').filter(x => /^\d/.test(x)).sort())
    await db.exec(readFileSync('prisma/migrations/' + dir + '/migration.sql', 'utf8'))
  await server.start()
}, 30000)
afterAll(async () => {
  await getDatabase().$disconnect()
  await server.stop()
  await db.close()
  vi.unstubAllEnvs()
})

test('rechaza datos incompletos y no envía ningún código', async () => {
  const r = await post('register', { ...data, firstName: ' ', password: 'short', email: 'bad', countryCode: 'XX' }).expect(422)
  expect(r.body.fields).toEqual(expect.arrayContaining(['firstName','password','email','countryCode']))
  expect(mailbox).not.toHaveBeenCalled()
})

test('sin remitente configurado no deja registros pendientes', async () => {
  vi.stubEnv('SES_FROM_EMAIL', '')
  try {
    await post('register', data).expect(503)
    expect(await getDatabase().user.count()).toBe(0)
  } finally { vi.stubEnv('SES_FROM_EMAIL', 'demo@example.invalid') }
})

test('crea una cuenta, impide duplicados, protege la clave y activa una sola vez', async () => {
  const r = await post('register', data).expect(201)
  const { id } = r.body
  expect(r.body).toEqual({ id: expect.any(String), currency: 'ARS', sent: true })
  const user = await getDatabase().user.findUniqueOrThrow({ where: { id } })
  expect(user.status).toBe('PENDING')
  expect(user.email).toBe('ivo@example.com')
  await post('resume-registration', { email: data.email, password: 'incorrect' }).expect(401)
  await post('resume-registration', { email: data.email, password: data.password }).expect(200, r.body)
  expect(await verify(user.password_hash, data.password)).toBe(true)
  await post('register', { ...data, email: 'ivo@example.com', documentNumber: 'TEST567' }).expect(409)
  await post('register', { ...data, email: 'other@example.com' }).expect(409)
  await post('resend-code', { id }).expect(429)
  const code = mailbox.mock.calls[0][1]
  await post('verify-email', { id, code: code === '111111' ? '222222' : '111111' }).expect(422)
  await post('verify-email', { id, code }).expect(200)
  await post('verify-email', { id, code }).expect(422)
  expect(await getDatabase().user.findUnique({ where: { id } })).toMatchObject({
    email_verified: true, verification_hash: null, status: 'ACTIVE',
  })
}, 15000)

test('si falla el correo se puede reenviar y un código vencido no activa la cuenta', async () => {
  const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
  mailbox.mockRejectedValueOnce(new Error('Email address is not verified: demo@example.com'))
  const r = await post('register', { ...data, countryCode:'ES', email:'demo@example.com', documentNumber:'DEMO456' }).expect(201)
  const { id } = r.body
  expect(r.body).toMatchObject({ sent:false, currency:'EUR' })
  expect(log).toHaveBeenCalledWith('verification_delivery_failed', 'IDENTITY_NOT_VERIFIED')
  log.mockRestore()
  await post('resend-code', { id }).expect(200)
  await getDatabase().user.update({ where:{ id }, data:{ verification_expires_at:new Date(0) } })
  await post('verify-email', { id, code:mailbox.mock.calls.at(-1)![1] }).expect(422)
  expect((await getDatabase().user.findUniqueOrThrow({ where:{ id } })).status).toBe('PENDING')
})

test('login, identidad privada, vencimiento y revocación', async () => {
  const input = { ...data, email: 'login@example.com', documentNumber: 'LOGIN123' }
  const { id } = await getDatabase().user.create({ data: {
    email: input.email, first_name: input.firstName, last_name: input.lastName,
    password_hash: await hashSecret(input.password), status: 'PENDING', country_code: 'AR',
    document_type: 'DEMO', document_number: input.documentNumber,
  } })
  const denied = { error: 'Campos incorrectos' }
  await post('login', input).expect(401, denied)
  await getDatabase().user.update({ where: { id }, data: { email_verified: true, status: 'ACTIVE' } })
  await post('login', { ...input, password: 'otra' }).expect(401, denied)
  await post('login', { ...input, email: 'unknown@example.com' }).expect(401, denied)
  const me = (token: string) => request(app).get('/api/v1/auth/me').auth(token, { type: 'bearer' })
  await request(app).get('/api/v1/auth/me').expect(401)
  const { body: { token } } = await post('login', { ...input, email: ' LOGIN@example.com ' }).expect(200)
  await me(token + 'x').expect(401)
  await me(token).expect(200, { id, first_name: 'Ivo', email: input.email })
  await request(app).post('/api/v1/auth/logout').auth(token, { type: 'bearer' }).expect(204)
  await me(token).expect(401)
  const second = await post('login', input).expect(200)
  await getDatabase().session.updateMany({
    where: { user_id: id, revoked_at: null },
    data: { created_at: new Date(Date.now() - 7200000), expires_at: new Date(Date.now() - 3600000) },
  })
  await me(second.body.token).expect(401)
})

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
