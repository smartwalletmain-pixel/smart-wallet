import { expect, test } from 'vitest'
import { consolidate } from '../src/features/dashboard/consolidate'

const quotes = [{ currency: 'ARS', date: '2026-12-25', rate: '1500' },
  { currency: 'EUR', date: '2026-12-27', rate: '0.9' }, { currency: 'BRL', date: '2026-12-27', rate: '5' }]
const wallet = (currency: string, balance: string) => ({ currency, balance })

test('suma las cuatro monedas sin modificar las billeteras', () => {
  const rows = [wallet('ARS','1500.00'),wallet('USD','1.00'),wallet('BRL','5.00'),wallet('EUR','0.90')]
  expect(consolidate(rows, 'EUR', quotes)).toEqual({ amount: '3.60', missing: [], dates: ['2026-12-25','2026-12-27'] })
  expect(consolidate(rows, 'ARS', quotes).amount).toBe('6000.00')
  expect(rows[0].balance).toBe('1500.00')
})
test('nunca muestra una suma parcial y no exige tasa para saldos en cero', () => {
  const rows = [wallet('USD','8.00'),wallet('EUR','1.00')]
  expect(consolidate(rows, 'USD', []).amount).toBeNull()
  expect(consolidate(rows, 'USD', [{ ...quotes[1], rate: '0' }]).amount).toBeNull()
  expect(consolidate([rows[0], wallet('EUR','0.00')], 'USD', []).amount).toBe('8.00')
  expect(consolidate([], 'ARS', quotes).amount).toBeNull()
})
test('redondea una vez y conserva centavos por encima del límite entero de Number', () => {
  expect(consolidate([wallet('ARS','6.00'), wallet('BRL','0.02')], 'USD', quotes).amount).toBe('0.01')
  expect(consolidate([wallet('EUR','999999999999999999.99')], 'EUR', []).amount).toBe('999999999999999999.99')
})
