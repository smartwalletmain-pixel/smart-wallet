# smart-wallet
Billetera virtual multimoneda con gestión presupuestaria.

Proyecto académico con saldos y operaciones simulados. Esta primera versión incluye una API Express y una pantalla React que comprueba la conexión.

## Desarrollo local

Usar Node.js 24 LTS o 26 y npm. Desde la raíz, abrir dos terminales.

En la primera, iniciar la API.

```sh
cd backend
npm ci
npm test
npm run dev
```

Consultar http://localhost:3000/health. Para cambiar el puerto o el origen permitido, copiar backend/.env.example a backend/.env y ajustar PORT y FRONTEND_ORIGIN.

En la segunda, iniciar la interfaz.

```sh
cd frontend
npm ci
npm run dev
```

Abrir http://localhost:5173. Si la API usa otra dirección, definir VITE_API_URL en frontend/.env antes de iniciar Vite. Toda variable VITE_ es pública. Mantener las credenciales en el entorno del backend.

## Pruebas de conexión y regresión

Desde la raíz, instalar dependencias con `npm ci --prefix backend` y `npm ci --prefix frontend`. Usar Node.js 24 LTS o 26. Las pruebas usan datos simulados y servidores locales, sin credenciales ni base de datos de producción.

| Comando desde la raíz | Cobertura |
| --- | --- |
| `npm --prefix backend test` | Vitest y Supertest comprueban salud, errores y orígenes CORS. |
| `npm --prefix frontend test` | Vitest y jsdom simulan respuestas de la API y comprueban la pantalla y los reintentos. |
| `npm --prefix frontend run test:e2e` | Playwright abre la app, detiene Express, verifica el error y recupera la conexión sin recargar la página. |

Para la prueba de navegador, instalar Chromium una vez con `npx playwright install chromium` desde frontend. Si ya hay Edge en Windows, se puede usar en su lugar con `$env:PW_CHANNEL='msedge'` en PowerShell. Dejar libres los puertos locales 45173 y 43000. Playwright administra ambos servidores durante la prueba. Las variables de esta prueba apuntan únicamente a la máquina local.

Los comandos devuelven un código distinto de cero ante un fallo. En PowerShell, consultar `$LASTEXITCODE` inmediatamente después del comando.

## Entrega

Ejecutar npm run build dentro de cada carpeta. Railway usa /backend, npm run build, npm start y el control de salud /health. El entorno proporciona PORT. Configurar FRONTEND_ORIGIN con el origen de la web publicada. El frontend genera frontend/dist.

La rama principal es main. Para nuevas tareas, crear una rama por tarjeta, ejecutar pruebas y compilaciones y abrir un pull request hacia main con los criterios de aceptación verificados.
