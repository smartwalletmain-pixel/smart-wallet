import { randomInt } from 'node:crypto'
import { hashSecret } from './hashSecret.ts'

export async function createVerification() {
  const code = randomInt(1_000_000).toString().padStart(6, '0')
  return { code, fields: {
    verification_hash: await hashSecret(code),
    verification_sent_at: new Date(),
    verification_expires_at: new Date(Date.now() + 600_000),
    verification_attempts: 0,
  } }
}
