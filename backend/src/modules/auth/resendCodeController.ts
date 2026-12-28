import type { Request, Response } from 'express'
import { z } from 'zod'
import { resendCode } from './resendCode.ts'

export async function resendCodeController(req: Request, res: Response) {
  const p = z.strictObject({ id: z.uuid() }).safeParse(req.body)
  if (!p.success) return res.status(422).json({ error: 'Solicitud inválida.' })
  const status = await resendCode(p.data.id)
  if (status === 'limited') return res.status(429).json({ error: 'Esperá un minuto antes de pedir otro código.' })
  if (status === 'failed') return res.status(503).json({ error: 'No pudimos enviar el correo. Intentá más tarde.' })
  return res.json({ sent: true })
}
