import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  const [status, setStatus] = useState('Verificando conexión…')
  async function check() {
    setStatus('Verificando conexión…')
    try {
      const api = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const res = await fetch(api + '/health', { signal: AbortSignal.timeout(5000) })
      if (!res.ok || (await res.json()).service !== 'smart-wallet') throw Error()
      setStatus('Servidor conectado')
    } catch { setStatus('Servidor sin conexión') }
  }
  useEffect(() => { void check() }, [])
  return <main>
    <header><b>◈ Smart Wallet</b><small>Proyecto académico</small></header>
    <section>
      <p>ESTADO DEL SISTEMA</p>
      <h1 role="status">{status}</h1>
      <span>Entorno de simulación · Sin operaciones bancarias reales</span>
      <button onClick={check}>Verificar conexión ↗</button>
    </section>
  </main>
}
createRoot(document.getElementById('root')!).render(<App />)
