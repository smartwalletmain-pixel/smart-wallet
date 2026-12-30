import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'

const secret = process.env.JWT_SECRET
if (secret && Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET requiere al menos 32 bytes')
// A single-instance server without a configured key invalidates sessions on restart.
const key = secret ? Buffer.from(secret) : randomBytes(32)
const audience = 'smart-wallet'

export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex')

export async function issueToken(id: string) {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const token = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' })
    .setSubject(id).setAudience(audience).setJti(randomUUID()).setIssuedAt().setExpirationTime(exp).sign(key)
  return { token, expiresAt: new Date(exp * 1000) }
}

export async function readSubject(token: string) {
  try {
    const result = await jwtVerify(token, key, { algorithms: ['HS256'], audience })
    return result.payload.sub
  } catch { return undefined }
}
