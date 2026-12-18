import { expect, test } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.ts'

test('CORS admite el frontend configurado y su preflight', async () => {
  const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
  await request(app).get('/health').set('Origin', origin)
    .expect('Access-Control-Allow-Origin', origin)
  await request(app).options('/health').set('Origin', origin)
    .set('Access-Control-Request-Method', 'GET')
    .expect(204).expect('Access-Control-Allow-Origin', origin)
})

test('CORS no autoriza un origen ajeno', async () => {
  const res = await request(app).get('/health').set('Origin', 'https://otro.invalid')
  expect(res.headers['access-control-allow-origin']).toBeUndefined()
})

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
