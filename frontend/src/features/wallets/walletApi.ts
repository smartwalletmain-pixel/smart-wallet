import { base } from '../../services/postAuth'

export async function walletApi<T>(token: string, path = '', body?: { country: string, currency: string }): Promise<T> {
  const response = await fetch(base + '/api/v1/wallets' + path, {
    method: body ? 'POST' : 'GET', body: JSON.stringify(body),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    cache: 'no-store', signal: AbortSignal.timeout(15000),
  }).catch(() => { throw new Error('No pudimos conectar. Revisá tu conexión.') })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'No pudimos consultar tus billeteras.')
  return result
}
