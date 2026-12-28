export type PendingRegistration = { id: string, currency: string, sent: boolean }
export const storageKey = 'smart-wallet.pending-registration'

export function savePending({ id, currency, sent }: PendingRegistration) {
  sessionStorage.setItem(storageKey, JSON.stringify({ id, currency, sent }))
}
