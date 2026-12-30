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
  await page.goto('/')
  await page.getByLabel('Usuario').fill('ivo@example.com')
  const password = page.getByLabel('Contraseña', { exact: true })
  await password.fill('incorrecta')
  const submit = page.getByRole('button', { name: 'Iniciar sesión' })
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText('Campos incorrectos')
  await password.fill('Demo1234')
  await submit.click()
  await expect(page.getByRole('heading')).toHaveText('¡Hola, Ivo!')
  await page.reload()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(submit).toBeVisible()
  await page.reload()
  await expect(submit).toBeVisible()
})
