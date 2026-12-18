# Smart Wallet · Arquitectura del MVP

[TEC-EP02-01](https://trello.com/c/NJdFyGXF) · Sprint 1 · [Contrato OpenAPI 3.1](openapi.json)

El despliegue actual permite comprobar la salud de la API con GET /health. El resto de las rutas son propuestas para implementar por tarjeta. Este documento no crea tablas ni ejecuta migraciones.

## Responsabilidades

```mermaid
flowchart TD
  subgraph V["Vercel · React"]
    UI["Pantallas de sesión, inicio, billeteras, envíos e historial"] --> Client["Cliente HTTP y caché por sesión"]
  end
  Client -->|HTTPS y JSON| HTTP
  subgraph R["Railway · API Express"]
    HTTP["Rutas, validación y errores"] --> Auth["Auth y Users"]
    HTTP --> Wallet["Wallets y Currencies"]
    HTTP --> Tx["Transactions y destinatarios"]
    HTTP --> Summary["Resumen e historial"]
    Summary --> Wallet
    Summary --> FX["Exchange Rates"]
    Tx --> Wallet
    Auth --> Repo["Repositorios Prisma"]
    Wallet --> Repo
    Tx --> Repo
    FX --> Repo
    Jobs["Tareas programadas"] --> FX
    Jobs --> Mail["Emails"]
    Mail --> Repo
  end
  Repo -->|Red privada| DB[("PostgreSQL · Railway")]
  FX --> Rates["Proveedor de tasas"]
  Mail --> SES["AWS SES"]
```

React muestra los importes y conserva el borrador mientras se edita. El servidor decide si se autoriza una operación. PostgreSQL conserva los datos y aplica restricciones y transacciones. Las claves de proveedores y DATABASE_URL quedan en el servidor. VITE_API_URL solo contiene la dirección pública de la API.

El backend es un monolito modular. En cada módulo de backend/src/modules, las rutas delegan en controladores, los esquemas Zod validan entradas, los servicios aplican reglas y los repositorios operan con Prisma. En frontend/src/features, cada funcionalidad usa el cliente común de servicios y gestiona carga, error, vacío y éxito. Los procesos programados usan los mismos servicios sin exponer rutas públicas de administración.

## Mapa del contrato

Las rutas de negocio usan /api/v1. Los métodos, campos, respuestas y errores por operación figuran en OpenAPI. Solo /health queda fuera del prefijo.

| Módulo | Rutas relativas | Reglas |
| --- | --- | --- |
| Auth y Users · EP04 | POST /auth/register, /auth/login y /auth/logout · GET /me | Email único, contraseña con hash y sesión revocable. |
| Wallets y Currencies · EP06 | GET /currencies · GET y POST /wallets · GET /wallets/{walletId} · POST /wallets/{walletId}/funding | Una wallet por usuario y moneda. Fondeo solo simulado, sobre cuenta propia, con registro de ingreso. |
| Exchange Rates · EP07 | GET /rates y /rates/history | El trabajo programado guarda valor, par, proveedor y fecha. Si falla, marcar stale. Sin tasa previa, devolver 404 al consultar la actual. |
| Transactions · EP08 | GET /recipients y /contacts · POST /transfers/preview y /transfers | Buscar solo destinatarios permitidos. Los contactos recientes o frecuentes se calculan por usuario. |
| Inicio · EP09 | GET /overview | Valuación informativa a la fecha indicada. Si falta alguna tasa, total es null y missingCurrencies identifica las monedas faltantes. |
| Movimientos · EP10 | GET /movements y /movements/{transactionId} | Paginación por cursor opaco, fecha descendente y desempate por ID. Lista vacía con 200. Solo participantes. |
| Emails · EP14 | Proceso interno | Tras confirmar, enviar por SES al emisor con ID, fecha, importe, moneda, estado y contraparte. Reintentar sin repetir el pago. |

## Sesiones y errores

Registro, login y salud son públicos. Para el resto, exigir Authorization Bearer con JWT firmado, vigente y asociado a una sesión activa. Al salir, invalidar la sesión y limpiar credenciales y caché del cliente. Nunca registrar tokens ni contraseñas. El servidor toma la identidad de la sesión y restringe cada consulta por propietario o participación. La búsqueda de destinatarios devuelve solo datos simulados compartibles, sin saldos ni correo.

Las rutas nuevas responden errores JSON con code, message y requestId. Por ejemplo, un saldo insuficiente devuelve 409 con {"code":"INSUFFICIENT_FUNDS","message":"Saldo insuficiente","requestId":"req-42"}. El cliente conserva el borrador y no muestra éxito. Usar 400 para sintaxis, 401 para sesión o credenciales inválidas sin revelar si existe el email, 403 para acciones restringidas, 404 para recursos inexistentes o ajenos, 409 para conflictos y 422 para reglas de validación. Limitar solicitudes con 429. Los errores 500 y 503 no incluyen datos internos.

## Transferencia de ejemplo

1. El usuario elige una cuenta de origen, un destinatario y un importe. Los importes y tasas viajan como cadenas decimales. El servidor valida la escala de la moneda y calcula con precisión decimal.
2. POST /transfers/preview valida y devuelve el resumen editable. No reserva ni debita fondos.
3. Al confirmar, el cliente bloquea el botón y envía POST /transfers con Idempotency-Key. Reutiliza la clave ante un reintento idéntico. Si cambia el contenido, debe usar una clave nueva.
4. El servicio vuelve a validar titularidad, saldo, moneda, cuenta destino e importe positivo. Rechaza autoenvíos. En una transacción, controla la clave por usuario y operación, condiciona el débito a fondos suficientes, acredita el destino interno y registra ambos movimientos con el mismo ID. Ante un fallo revierte todo. Una repetición idéntica devuelve el resultado guardado y una clave reutilizada con otro cuerpo devuelve 409. La misma regla protege el fondeo.
5. En esa transacción se registra el aviso pendiente. Solo tras confirmar se procesa el correo, identificándolo por transferencia y destinatario para evitar duplicados. Un error de SES no revierte el saldo. Un destino externo de demo nunca dispara un envío bancario.

## Decisiones pendientes para el modelo de datos

Validar monedas iniciales, moneda de referencia, saldo de apertura, límites del fondeo y reglas para envíos entre monedas. El contrato inicial presupone transferencias en la misma moneda y cotizaciones solo para visualización. El DER, las claves y las migraciones corresponden a TEC-EP02-02. Los presupuestos, objetivos e IA se incorporarán en sus épicas.
