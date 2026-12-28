export function emailMode() {
  if (process.env.LOCAL_EMAIL_PREVIEW === 'true' && process.env.NODE_ENV === 'development'
      && !process.env.RAILWAY_ENVIRONMENT) return 'preview'
  return process.env.AWS_REGION && process.env.SES_FROM_EMAIL ? 'ses' : 'unavailable'
}
