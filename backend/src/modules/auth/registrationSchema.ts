import { z } from 'zod'

const name = z.string().trim().min(1).max(80).regex(/^\p{L}[\p{L}\p{M} '’.-]*$/u)
export const registrationSchema = z.strictObject({
  firstName: name,
  lastName: name,
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).max(128).regex(/[0-9]/).regex(/\p{L}/u),
  countryCode: z.enum('AR US BR DE AT BE BG CY HR DK SK SI ES EE FI FR GR HU IE IT LV LT LU MT NL PL PT CZ RO SE'.split(' ')),
  documentNumber: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{5,20}$/),
})
export type Registration = z.infer<typeof registrationSchema>
