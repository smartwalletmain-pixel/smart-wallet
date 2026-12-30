export function formatBalance(value: string) {
  const [units, cents] = value.split('.')
  return BigInt(units).toLocaleString('es-AR') + ',' + cents
}
