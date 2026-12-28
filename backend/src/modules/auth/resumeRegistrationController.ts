import type { Request, Response } from 'express'
import { z } from 'zod'
import { resumeRegistration } from './resumeRegistration.ts'

export async function resumeRegistrationController(req: Request, res: Response) {
  const parsed = z.strictObject({ email: z.string().trim().toLowerCase().pipe(z.email()), password: z.string().max(128) }).safeParse(req.body)
  const pending = parsed.success && await resumeRegistration(parsed.data.email, parsed.data.password)
  if (!pending) return res.status(401).json({ error: 'No pudimos recuperar una verificación pendiente con esos datos.' })
  return res.json(pending)
}
