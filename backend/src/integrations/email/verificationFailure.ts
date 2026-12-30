// No registrar mensajes completos de AWS: pueden incluir direcciones o identificadores.
export function verificationFailure(error: unknown): string {
  if (!(error instanceof Error)) return 'UNKNOWN'
  if (/email address is not verified|identities failed the check/i.test(error.message))
    return 'IDENTITY_NOT_VERIFIED'
  if (/not authorized to perform/i.test(error.message)) return 'ACCESS_DENIED'
  switch (error.name) {
    case 'AccessDenied':
    case 'AccessDeniedException': return 'ACCESS_DENIED'
    case 'InvalidClientTokenId':
    case 'SignatureDoesNotMatch':
    case 'CredentialsProviderError':
    case 'ExpiredToken': return 'CREDENTIALS'
    case 'MessageRejected': return 'REJECTED'
    case 'AbortError':
    case 'TimeoutError': return 'TIMEOUT'
    case 'Throttling':
    case 'ThrottlingException': return 'THROTTLED'
    default: return 'UNKNOWN'
  }
}
