import { useState } from 'react'

export function useRequest() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    try { await action() }
    catch (err) { setError(err instanceof Error ? err.message : 'Intentá nuevamente.') }
    finally { setBusy(false) }
  }
  return { busy, error, run }
}
