import { randomBytes, randomInt } from 'node:crypto'

export function walletIdentity(country: string) {
  const digits = () => randomInt(1000000000).toString().padStart(9, '0')
  return {
    alias: 'sw.' + country.toLowerCase() + '.' + randomBytes(8).toString('hex'),
    cvu: '0000' + digits() + digits(),
  }
}
