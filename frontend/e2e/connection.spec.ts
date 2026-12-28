import { test, expect } from '@playwright/test'
import { createServer } from 'node:http'
import { once } from 'node:events'

test('conexión, caída y recuperación de Express sin recargar la página', async ({ page, baseURL }) => {
  process.env.FRONTEND_ORIGIN = baseURL
  const { app } = await import('../../backend/src/app.ts')
  const api = createServer(app)
  async function start() {
    api.listen(43000, '127.0.0.1')
    await once(api, 'listening')
  }
  async function stop() {
    const closed = once(api, 'close')
    api.close()
    api.closeAllConnections()
    await closed
  }
  const status = page.getByRole('status')
  const retry = page.getByRole('button', { name: /Verificar conexión/ })
  await start()
  try {
    await page.goto('/#estado')
    await expect(status).toHaveText('Servidor conectado')
    await stop()
    await retry.click()
    await expect(status).toHaveText('Servidor sin conexión')
    await start()
    await retry.click()
    await expect(status).toHaveText('Servidor conectado')
  } finally {
    if (api.listening) await stop()
  }
})
