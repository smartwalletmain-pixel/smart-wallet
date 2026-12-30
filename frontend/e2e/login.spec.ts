import { test, expect } from '@playwright/test'

test('ingreso, sesión privada y salida desde el celular', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('**/api/v1/auth/login', route =>
    route.request().postDataJSON().password === 'Demo1234'
      ? route.fulfill({ json: { token: 'example', expiresAt: new Date(Date.now()+60000) } })
      : route.fulfill({ status: 401, json: { error: 'Campos incorrectos' } }))
  await page.route('**/api/v1/auth/me', route => {
    expect(route.request().headers().authorization).toBe('Bearer example')
    return route.fulfill({ json: { first_name: 'Ivo', email: 'ivo@example.com' } })
  })
  await page.route('**/api/v1/auth/logout', route => route.fulfill({ status: 204 }))
  await page.route('**/api/v1/rates/refresh', route => route.fulfill({ json: {
    historical: true, source: { name: 'Frankfurter', website: 'https://frankfurter.dev/' },
    quotes: [{ currency: 'ARS', date: '2025-01-05', rate: '1234.56' }],
  } }))
  const wallets = [{ id: 'a', currency: 'ARS', name: 'Peso argentino', country: 'Argentina',
    balance: '1000.00', alias: 'sw.ar.demo', cvu: '0000000000000000000001' }]
  await page.route('**/api/v1/wallets', route => {
    expect(route.request().headers().authorization).toBe('Bearer example')
    if (route.request().method() === 'POST') {
      expect(route.request().postDataJSON()).toEqual({ country: 'US', currency: 'USD' })
      wallets.push({ id: 'b', currency: 'USD', name: 'Dólar estadounidense', country: 'Estados Unidos',
        balance: '0.00', alias: 'sw.us.demo', cvu: '0000000000000000000002' })
    }
    return route.fulfill({ json: { wallets, available: wallets.length === 1 ?
      [{ code: 'US', name: 'Estados Unidos', currency_code: 'USD' }] : [] } })
  })
  await page.route('**/wallets/*/movements', route => route.fulfill({ json: [] }))
  await page.goto('/')
  await page.getByLabel('Usuario').fill('ivo@example.com')
  const password = page.getByLabel('Contraseña', { exact: true })
  await password.fill('incorrecta')
  const submit = page.getByRole('button', { name: 'Iniciar sesión' })
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText('Campos incorrectos')
  await password.fill('Demo1234')
  await submit.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('¡Hola, Ivo!')
  await expect(page.getByText('1.000,00', { exact: true })).toBeVisible()
  await expect(page.getByText(/Las dos APIs/)).toBeVisible()
  await expect(page.getByText('Actualizado el 05/01/2025')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Frankfurter' })).toBeVisible()
  const total = page.getByLabel('Saldo total')
  await expect(total).toHaveText('ARS 1.000,00')
  const ref = page.getByLabel('Moneda de referencia')
  await ref.selectOption('USD')
  await expect(total).toHaveText('USD 0,81')
  await expect(page.getByText('Histórico · Frankfurter · 05/01/2025')).toBeVisible()
  await ref.selectOption('EUR')
  await expect(page.getByText(/Falta cotización para EUR/)).toBeVisible()
  await ref.selectOption('ARS')
  await page.getByLabel('Ocultar saldos').click()
  await expect(page.getByText(/1\.000,00/)).toHaveCount(0)
  await page.getByLabel('Mostrar saldos').click()
  await page.getByRole('button', { name: 'Recibir y ver datos' }).click()
  await expect(page.getByText('sw.ar.demo')).toBeVisible()
  await page.getByRole('button', { name: /Agregar/ }).click()
  await page.getByRole('combobox', { name: 'País' }).selectOption('US')
  await page.getByRole('combobox', { name: 'Moneda', exact: true }).selectOption('USD')
  await page.getByRole('button', { name: 'Crear billetera' }).click()
  await expect(page.getByText('Últimos movimientos · USD')).toBeVisible()
  await expect(page.getByText('0,00', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.reload()
  await expect(page.getByText('Dólar estadounidense')).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(submit).toBeVisible()
  await page.reload()
  await expect(submit).toBeVisible()
})
