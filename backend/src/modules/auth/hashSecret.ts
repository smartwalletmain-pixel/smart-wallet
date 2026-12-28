import { hash } from '@node-rs/argon2'

export function hashSecret(value: string) {
  return hash(value, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 })
}
