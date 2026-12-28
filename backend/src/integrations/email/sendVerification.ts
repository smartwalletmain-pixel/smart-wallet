import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'
import { emailMode } from '../../config/emailMode.ts'

export async function sendVerification(email: string, code: string) {
  if (emailMode() === 'preview') {
    console.info('Smart Wallet · Código local de prueba:', code)
    return
  }
  const from = process.env.SES_FROM_EMAIL
  const region = process.env.AWS_REGION
  if (!from || !region) throw new Error('SES sin configurar')
  const client = new SESClient({ region, maxAttempts: 2 })
  try {
    await client.send(new SendEmailCommand({
      Source: from, Destination: { ToAddresses: [email] },
      Message: {
        Subject: { Data: 'Verificá tu cuenta de Smart Wallet', Charset: 'UTF-8' },
        Body: { Text: { Data: 'Tu código es ' + code + '. Vence en 10 minutos. No lo compartas. Si no solicitaste el registro, ignorá este mensaje.', Charset: 'UTF-8' } },
      },
    }), { abortSignal: AbortSignal.timeout(10000) })
  } finally { client.destroy() }
}
