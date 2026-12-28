// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { ServerStatus } from '../src/ServerStatus'

const fetchMock = vi.fn()
const host = document.createElement('div')
let root: Root
const status = () => host.querySelector('[role=status]')?.textContent
const healthy = () => Response.json({ service: 'smart-wallet', status: 'ok' })

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubEnv('VITE_API_URL', 'http://localhost:3000/')
  vi.stubGlobal('fetch', fetchMock.mockReset())
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('consulta la URL configurada y reconoce el servidor', async () => {
  fetchMock.mockResolvedValueOnce(healthy())
  await act(async () => root.render(<ServerStatus />))
  expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/health', expect.any(Object))
  expect(status()).toBe('Servidor conectado')
})

test.each([
  ['red caída', async () => { throw new TypeError('offline') }],
  ['HTTP 503', async () => new Response('', { status: 503 })],
  ['JSON inválido', async () => new Response('html')],
  ['otro servicio', async () => Response.json({ service: 'otro', status: 'ok' })],
  ['estado degradado', async () => Response.json({ service: 'smart-wallet', status: 'error' })],
] as const)('permite reintentar tras %s', async (_, response) => {
  fetchMock.mockImplementationOnce(response).mockResolvedValueOnce(healthy())
  await act(async () => root.render(<ServerStatus />))
  expect(status()).toBe('Servidor sin conexión')
  await act(async () => host.querySelector('button')!.click())
  expect(status()).toBe('Servidor conectado')
})
