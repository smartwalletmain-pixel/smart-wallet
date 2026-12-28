# Registro y verificación · US-EP04-01 y US-EP04-03

El registro se abre en la raíz del sitio. Solicita nombre, apellido, correo, país, documento de prueba y contraseña. La UE requiere elegir el país concreto para respetar la relación con countries. El código de moneda proviene de PostgreSQL. La activación de la cuenta no crea una sesión, una billetera ni una acreditación. El login y las operaciones de billetera tienen sus propias tarjetas.

## Probar localmente

1. En backend ejecutar `npm ci`. Copiar .env.example a .env y configurar DATABASE_URL para PostgreSQL local. Verificar el destino antes de aplicar migraciones.
2. Ejecutar `npm run build`, `npm run db:deploy` y `npm run dev`. Para probar sin enviar correos, configurar NODE_ENV=development y LOCAL_EMAIL_PREVIEW=true solo en una máquina de desarrollo privada. Leer el código temporal en la consola local del servidor. Esta opción se deshabilita en Railway.
3. En frontend ejecutar `npm ci` y `npm run dev`. Abrir http://localhost:5173. Usar solo datos ficticios. Las variables del backend no deben copiarse a Vite.
4. Para correo real, configurar AWS_REGION, SES_FROM_EMAIL y la cadena de credenciales del SDK de AWS en el servidor. Usar un remitente verificado y permisos de envío SES. En sandbox se necesita un destinatario autorizado. Sin configuración de correo el registro devuelve 503 antes de crear el usuario.

## Archivos por tarea

| Función | Archivo |
| --- | --- |
| Registro | frontend/src/features/registration/RegistrationForm.tsx |
| Selección de región | frontend/src/features/registration/CountryField.tsx |
| Verificación y recuperación de registro | VerifyEmailForm.tsx y ResumeRegistrationForm.tsx |
| Componentes compartidos | frontend/src/components/{Button,TextField,PasswordField,WalletLogo}.tsx |
| Solicitudes HTTP | frontend/src/services/postAuth.ts |
| Validación y persistencia | backend/src/modules/auth/registrationSchema.ts y registerUser.ts |
| Envío | backend/src/integrations/email/sendVerification.ts |
| Validación, reenvío y reanudación | backend/src/modules/auth/{verifyEmail,resendCode,resumeRegistration}.ts |

El código de seis dígitos vence a los diez minutos. Se permiten cinco intentos por código y un reenvío por minuto. La verificación consume el código y pasa la cuenta de PENDING a ACTIVE. Si SES falla, el usuario puede volver a solicitar el envío. Para retomar en otra pestaña, elegir «Ya tengo un código» y acreditar el registro pendiente con correo y contraseña. El navegador conserva en sessionStorage solo el identificador, la moneda y el estado del envío.

Las pruebas de backend ejecutan las migraciones en PGlite temporal en 127.0.0.1:49327 y sustituyen el envío por un buzón simulado. La prueba móvil intercepta la API con Playwright. Ninguna prueba envía correos reales.
