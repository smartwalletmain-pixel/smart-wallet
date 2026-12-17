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

## Entrega

Ejecutar npm run build dentro de cada carpeta. Railway usa /backend, npm run build, npm start y el control de salud /health. El entorno proporciona PORT. Configurar FRONTEND_ORIGIN con el origen de la web publicada. El frontend genera frontend/dist.

La rama principal es main. Para nuevas tareas, crear una rama por tarjeta, ejecutar pruebas y compilaciones y abrir un pull request hacia main con los criterios de aceptación verificados.
