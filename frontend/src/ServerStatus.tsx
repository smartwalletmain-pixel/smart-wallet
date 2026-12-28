import React, { useEffect, useState } from 'react'

export function ServerStatus() {
  const [status, setStatus] = useState('Verificando conexión…')
  async function check() {
    setStatus('Verificando conexión…')
    try {
      const api = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const res = await fetch(api.replace(/\/+$/, '') + '/health', {
        signal: AbortSignal.timeout(5000),
        cache: 'no-store',
      })
      if (!res.ok) throw Error()
      const data = await res.json()
      if (data.service !== 'smart-wallet' || data.status !== 'ok') throw Error()
      setStatus('Servidor conectado')
    } catch { setStatus('Servidor sin conexión') }
  }
  useEffect(() => { void check() }, [])
  return <main className="serverStatus">
    <header><b>◈ Smart Wallet</b><small>Proyecto académico</small></header>
    <section>
      <p>ESTADO DEL SISTEMA</p>
      <h1 role="status">{status}</h1>
      <span>Entorno de simulación · Sin operaciones bancarias reales</span>
      <button disabled={status === 'Verificando conexión…'} onClick={check}>Verificar conexión ↗</button>
    </section>
  </main>
}
