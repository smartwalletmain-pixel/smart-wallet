import type { Request, Response } from 'express'
import { registrationSchema } from './registrationSchema.ts'
import { registerUser } from './registerUser.ts'
import { emailMode } from '../../config/emailMode.ts'

export async function registerController(req: Request, res: Response) {
  const parsed = registrationSchema.safeParse(req.body)
  if (!parsed.success) return res.status(422).json({ error: 'Revisá los datos ingresados.', fields: parsed.error.issues.map(i => i.path[0]) })
  if (emailMode() === 'unavailable')
    return res.status(503).json({ error: 'El envío de correos todavía no está configurado. Intentá más tarde.' })
  try {
    const result = await registerUser(parsed.data)
    return res.status(201).json(result)
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'P2002')
      return res.status(409).json({ error: 'Ya existe una cuenta con ese correo o documento.' })
    throw err
  }
}
