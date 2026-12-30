# Integridad de saldos y movimientos · TEC-EP02-03

El servicio interno `transferInternal(actor, input)` recibe el identificador del usuario autenticado y un objeto con `source`, `destination`, `amount` y `key`. El monto se envía como texto decimal positivo con hasta dos decimales. El futuro controlador deberá obtener el usuario de la sesión y conservar la clave de operación entre reintentos. Todavía no hay un endpoint público de transferencias.

## Reglas

- Se bloquean ambas billeteras por UUID en orden ascendente dentro de una transacción PostgreSQL READ COMMITTED. Deben estar activas, pertenecer a cuentas activas verificadas y compartir moneda. El origen debe pertenecer al usuario.
- La clave es única por usuario y lleva el prefijo interno `internal:`. Repetir los mismos datos devuelve el ID original. Reutilizar la clave con datos diferentes genera un conflicto. Una operación revertida no consume la clave.
- Cada cambio usa `postMovement` dentro de una transacción. El débito exige saldo suficiente en el UPDATE. El importe, saldo previo y saldo posterior quedan asociados a la operación. Una excepción cancela todos los cambios, incluso la copia de los datos de origen y destino.
- El fondeo inicial se ejecuta dentro de la transacción de creación de la billetera principal. Los cambios de saldo futuros deben pasar por el mismo mecanismo. Las actualizaciones SQL directas fuera del servicio no generan movimientos automáticamente.

## Pruebas

Desde backend, ejecutar `npm test`. Las pruebas generales usan PGlite. Para probar con múltiples conexiones, preparar una base PostgreSQL local nueva y exclusiva de pruebas en 127.0.0.1 con nombre integrity_ seguido de letras minúsculas o dígitos. Aplicar las migraciones con DATABASE_URL apuntando a esa base mediante `npm run db:deploy`. Asignar la misma URL a TEST_POSTGRES_URL y ejecutar `npm test -- tests/transactions.test.ts`. La suite crea usuarios y movimientos ficticios, incluidos saldos extremos para provocar un fallo de crédito. Nunca usar datos reales.
