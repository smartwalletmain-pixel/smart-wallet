import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { registerController } from './registerController.ts'
import { resumeRegistrationController } from './resumeRegistrationController.ts'
import { verifyEmailController } from './verifyEmailController.ts'
import { resendCodeController } from './resendCodeController.ts'

export const registrationRoutes = Router()
const limit = rateLimit({ windowMs: 15 * 60000, limit: 15, message: { error: 'Demasiados intentos. Probá más tarde.' } })
registrationRoutes.post('/register', limit, registerController)
registrationRoutes.post('/resume-registration', limit, resumeRegistrationController)
registrationRoutes.post('/verify-email', limit, verifyEmailController)
registrationRoutes.post('/resend-code', limit, resendCodeController)
