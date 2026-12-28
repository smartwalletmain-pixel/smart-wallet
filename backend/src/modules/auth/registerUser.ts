import type { Registration } from './registrationSchema.ts'
import { getDatabase } from '../../config/getDatabase.ts'
import { createVerification } from './createVerification.ts'
import { hashSecret } from './hashSecret.ts'
import { deliverCode } from './deliverCode.ts'

export async function registerUser(input: Registration) {
  const db = getDatabase()
  const { code, fields } = await createVerification()
  const user = await db.user.create({
    data: {
      first_name: input.firstName, last_name: input.lastName, email: input.email,
      password_hash: await hashSecret(input.password), country_code: input.countryCode,
      document_type: 'DEMO', document_number: input.documentNumber, status: 'PENDING',
      ...fields,
    },
    select: { id: true, email: true, rel_country_code: { select: { currency_code: true } } },
  })
  const sent = await deliverCode(user, code, fields.verification_hash)
  return { id: user.id, currency: user.rel_country_code.currency_code, sent }
}
