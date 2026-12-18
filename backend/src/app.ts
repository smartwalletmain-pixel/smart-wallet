import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'

export const app = express()
app.use(helmet())
const frontend = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
app.use(cors({ origin: [frontend] }))
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'smart-wallet' }))
app.use(rateLimit({ windowMs: 60000, limit: 120 }))
app.use(express.json({ limit: '100kb' }))
app.use((_req, res) => res.status(404).json({ error: 'Ruta inexistente' }))

const errors: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err)
  const status = [400, 413, 415].includes(err.status) ? err.status : 500
  res.status(status).json({ error: status === 500 ? 'Error interno' : 'Solicitud inválida' })
}
app.use(errors)
