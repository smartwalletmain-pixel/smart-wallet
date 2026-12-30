export const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '')

export async function postAuth(path: string, payload: object) {
  const response = await fetch(base + '/api/v1/auth/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(25000),
  }).catch(() => { throw new Error('No pudimos conectar con el servidor. Volvé a intentar.') })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new Error(data?.error || 'No se pudo completar la solicitud.')
  return data
}
