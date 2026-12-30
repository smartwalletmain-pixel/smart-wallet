import { base } from './postAuth'

export async function sessionRequest(path: 'me' | 'logout', token: string) {
  const res = await fetch(base + '/api/v1/auth/' + path, {
    method: path === 'me' ? 'GET' : 'POST',
    headers: { Authorization: 'Bearer ' + token },
    signal: AbortSignal.timeout(12000), cache: 'no-store',
  })
  if (!res.ok && res.status !== 401) throw new Error('Servicio no disponible')
  return res
}
