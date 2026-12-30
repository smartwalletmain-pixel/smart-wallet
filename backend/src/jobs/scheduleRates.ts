import { refreshRates } from '../modules/rates/refreshRates.ts'

export function scheduleRates() {
  setInterval(() => {
    void refreshRates().catch(() => console.warn('rate_refresh_failed'))
  }, 60 * 60 * 1000).unref()
}
