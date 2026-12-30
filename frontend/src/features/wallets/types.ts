export type Wallet = {
  id: string, currency: string, name: string, country: string,
  alias: string, cvu: string, balance: string
}
export type Country = { code: string, name: string, currency_code: string }
export type Portfolio = { wallets: Wallet[], available: Country[] }
export type Movement = {
  id: string, date: string, amount: string, direction: 'CREDIT' | 'DEBIT', description: string
}
