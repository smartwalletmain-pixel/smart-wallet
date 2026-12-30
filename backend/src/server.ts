import { z } from 'zod'
import { app } from './app.ts'
import { scheduleRates } from './jobs/scheduleRates.ts'

const port = z.coerce.number().int().min(1).max(65535).parse(process.env.PORT ?? 3000)
scheduleRates()
app.listen(port, '0.0.0.0', () => console.log('Smart Wallet · Puerto', port))
