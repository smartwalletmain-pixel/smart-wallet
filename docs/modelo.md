# Smart Wallet · Modelo relacional del Sprint 1

[Explorar campos y relaciones](modelo.html) · [Esquema Prisma](../backend/prisma/schema.prisma) · [Migración inicial](../backend/prisma/migrations/20261218010000_sprint1/migration.sql)

```mermaid
erDiagram
  currencies ||--o{ countries : "currency_code"
  countries ||--o{ users : "country_code"
  users ||--o{ sessions : "user_id"
  users ||--o{ wallets : "user_id"
  currencies ||--o{ wallets : "currency_code"
  exchange_rate_providers ||--o{ exchange_rate_batches : "provider_id"
  exchange_rate_batches ||--o{ exchange_rates : "batch_id"
  currencies ||--o{ exchange_rates : "base_code"
  currencies ||--o{ exchange_rates : "quote_code"
  users ||--o{ transactions : "initiated_by"
  currencies ||--o{ transactions : "currency_code"
  currencies ||--o{ transactions : "fee_currency"
  exchange_rates |o--o{ transactions : "exchange_rate_id"
  transactions ||--o| transfers : "transaction_id"
  wallets ||--o{ transfers : "source_wallet_id"
  wallets |o--o{ transfers : "destination_wallet_id"
  transactions ||--o{ movements : "transaction_id"
  wallets ||--o{ movements : "wallet_id"
  users ||--o{ email_logs : "user_id"
  transactions |o--o{ email_logs : "transaction_id"
```

## Criterios de diseño

- Al verificar el correo o ingresar con una cuenta anterior, el país determina la primera billetera. Se acreditan una sola vez 1.000 unidades de su moneda mediante FUNDING y un movimiento de crédito simulado en la misma transacción. Las adicionales empiezan en cero. No se usa WELCOME, reservado para el supuesto de convertir desde USD.
- El alias generado tiene formato sw.país.identificador y conserva el código de país de la billetera. Si se habilita su edición, migrar ese código a un campo independiente antes de modificar los alias.
- Solo se precargan monedas y países. EUR es la asignación académica de los 27 países de la UE. Los proveedores y límites de fondeo quedan pendientes.
- El saldo inicial técnico es cero. La bienvenida es un movimiento separado. Cada importe se expresa en la moneda de la transacción. La comisión vale cero por defecto y comparte moneda. El total es importe más comisión.
- Cada envío guarda una instantánea de los datos de ambas partes. Un envío interno vincula dos billeteras de la misma moneda. Un destino externo solo es una simulación.
- Las restricciones SQL complementan Prisma. La validación de la tasa aplicada, el bloqueo concurrente, la actualización atómica de saldos y la generación de ambos movimientos corresponden a TEC-EP02-03. No modificar la moneda ni el titular de una billetera con historial.
- La aplicación deberá normalizar documentos y alias. Solo se admiten datos de prueba. Las sesiones guardan un resumen del token. Los correos usan claves de deduplicación.
- El modelo no incluye conversión entre billeteras, fondos, categorías, presupuestos ni IA. La política de retiros está pendiente. El tipo WITHDRAWAL queda reservado.
