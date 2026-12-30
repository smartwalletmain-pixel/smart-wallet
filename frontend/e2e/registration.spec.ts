import { test, expect } from '@playwright/test'

test('registro móvil, selección de moneda y verificación', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('**/api/v1/auth/register', async route => {
    expect(route.request().postDataJSON()).toMatchObject({ countryCode: 'ES', firstName: 'Ivo', lastName: 'Martínez' })
    await route.fulfill({ status: 201, json: { id: 'demo', currency: 'EUR', sent: true } })
  })
  await page.route('**/api/v1/auth/verify-email', route =>
    route.fulfill({ json: { verified: true } }))
  await page.goto('/#registro')
  if (process.env.REGISTRATION_SCREENSHOT) await page.screenshot({ path: process.env.REGISTRATION_SCREENSHOT, fullPage: true })
  await expect(page.getByRole('heading')).toHaveText('Creá tu cuenta')
  await page.getByLabel('Nombre', {exact:true}).fill('Ivo')
  await page.getByLabel('Apellido').fill('Martínez')
  await page.getByLabel('Email').fill('demo@example.com')
  await page.getByLabel('País o región').selectOption('EU')
  await page.getByLabel('País de la Unión Europea').selectOption('ES')
  await page.getByLabel('Documento ficticio').fill('DEMO123')
  await page.getByLabel('Contraseña', {exact:true}).fill('Prueba123')
  await page.getByRole('button', {name:'Mostrar contraseña'}).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', {name:'Crear cuenta'}).click()
  await expect(page.getByRole('heading')).toHaveText('Revisá tu correo')
  await page.reload()
  await page.getByLabel('Código de verificación').fill('123456')
  await page.getByRole('button', {name:'Verificar correo'}).click()
  await expect(page.getByRole('status')).toContainText('EUR')
})
