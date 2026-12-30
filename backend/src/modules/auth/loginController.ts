import type { RequestHandler } from 'express'
import { login } from './login.ts'
import { z } from 'zod'

const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(1).max(128),
})

export const loginController: RequestHandler = async (req, res) => {
  const input = credentials.safeParse(req.body)
  const result = input.success && await login(input.data.email, input.data.password)
  if (!result) res.status(401).json({ error: 'Campos incorrectos' })
  else res.json(result)
}
