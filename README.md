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

## PostgreSQL y Prisma

Desde backend, ejecutar npm ci. Para desarrollo, copiar .env.example a .env y ajustar DATABASE_URL a una base PostgreSQL local de desarrollo. Mantener .env fuera de Git. Railway inyecta la referencia privada `${{Postgres.DATABASE_URL}}` en DATABASE_URL del servicio backend. No copiar credenciales al frontend.

1. Ejecutar `npm run db:validate` para comprobar el esquema.
2. Ejecutar `npm run build` para generar el cliente Prisma y compilar.
3. Ejecutar `npm run db:check` para probar la conexión mediante SELECT 1. El comando devuelve un código distinto de cero si falla. El endpoint /health comprueba únicamente el servidor HTTP.

El esquema inicial está vacío. Cuando se apruebe el modelo de EP02, editar prisma/schema.prisma y ejecutar `npm run db:migrate -- --name inicial` únicamente sobre desarrollo, con permiso para crear la base auxiliar de Prisma. Usar un nombre descriptivo nuevo en los cambios posteriores. Revisar el SQL, repetir la compilación y las pruebas y versionar prisma/migrations junto con el esquema.

Para producción, ejecutar `npm run db:deploy` en la red privada de Railway con la CLI de Prisma instalada y las migraciones revisadas. No usar migrate dev ni reset en producción. Después, ejecutar `npm run db:check`.

## Entrega

Ejecutar npm run build dentro de cada carpeta. Railway usa /backend, npm run build, npm start y el control de salud /health. El entorno proporciona PORT. Configurar FRONTEND_ORIGIN con el origen de la web publicada. El frontend genera frontend/dist.

La rama principal es main. Para nuevas tareas, crear una rama por tarjeta, ejecutar pruebas y compilaciones y abrir un pull request hacia main con los criterios de aceptación verificados.
