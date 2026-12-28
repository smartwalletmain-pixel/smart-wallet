import type { Request, Response } from 'express'
import { z } from 'zod'
import { verifyEmail } from './verifyEmail.ts'

export async function verifyEmailController(req: Request, res: Response) {
  const p = z.strictObject({ id: z.uuid(), code: z.string().regex(/^\d{6}$/) }).safeParse(req.body)
  if (!p.success || !await verifyEmail(p.data.id, p.data.code))
    return res.status(422).json({ error: 'Código incorrecto, vencido o ya utilizado. Máximo 5 intentos.' })
  return res.json({ verified: true })
}
