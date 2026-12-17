import { expect, test } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.ts'

test('salud del servidor', async () => {
  const res = await request(app).get('/health').expect(200)
  expect(res.body).toEqual({ status: 'ok', service: 'smart-wallet' })
})
test('ruta inexistente', async () => {
  await request(app).get('/missing').expect(404, { error: 'Ruta inexistente' })
})
test('manejo de JSON inválido sin exponer el contenido', async () => {
  await request(app).post('/').type('json').send('{privado').expect(400, { error: 'Solicitud inválida' })
})
