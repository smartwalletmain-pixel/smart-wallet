import { expect, test } from 'vitest'
import { hashSecret } from '../src/modules/auth/hashSecret.ts'
import request from 'supertest'
import { app } from '../src/app.ts'
import { getDatabase } from '../src/config/getDatabase.ts'
import { useDatabase } from './useDatabase.ts'

useDatabase(49328)
const data = { firstName: 'Ivo', lastName: 'Martínez', email: 'IVO@example.com',
  documentNumber: 'DEMO123', countryCode: 'AR', password: 'SoloDemo123' }
const post = (path: string, body: object) => request(app).post('/api/v1/auth/' + path).send(body)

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
