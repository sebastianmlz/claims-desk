# Frontend de Mini Punto de Reclamo

Aplicación en Next.js 16 con App Router, React, TypeScript y Tailwind CSS. Consume la API real del backend para registrar, consultar y administrar reclamos.

## Rutas y flujos

- `/`: página institucional con accesos a los flujos y el total agregado de reclamos.
- `/reclamos`: formulario validado; al completarlo muestra el folio y la fecha límite devueltos por la API.
- `/seguimiento`: consulta con folio y correo, estado actual e historial cronológico.
- `/admin`: inicio de sesión con la clave configurada, listado paginado con filtro por estado y actualización de reclamos.

El cliente HTTP está separado en `src/services/claimsApi.ts`. Interpreta los errores de la API, incluidos los `ProblemDetails`, para que los formularios puedan mostrarlos junto a los campos correspondientes. Los componentes muestran estados de carga, error y ausencia de resultados; los botones de envío se deshabilitan mientras se procesa la solicitud.

## Datos obtenidos en el servidor

La página `/` es un Server Component y consulta `GET /api/claims/stats` durante el renderizado. Elegí mostrar el total agregado porque aporta contexto público sin exponer datos personales. El conteo llega en el HTML inicial, y `cache: "no-store"` evita reutilizar una cifra anterior entre solicitudes. Si la API no está disponible, la portada conserva su contenido y muestra el mensaje institucional sin el número.

En Docker, la página consulta la API por la red interna mediante `INTERNAL_API_URL=http://backend:8080`. En desarrollo local utiliza `NEXT_PUBLIC_API_URL`, que también configura las solicitudes iniciadas por el navegador.

## Configuración y ejecución local

Requisitos: Node.js 24 y pnpm 10. La API debe estar disponible en `http://localhost:5000/api`.

```bash
pnpm install
pnpm dev
```

Abre <http://localhost:3000>. La URL de la API se puede cambiar en `.env.local`, a partir de `.env.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

No configures la clave administrativa con una variable `NEXT_PUBLIC_*`. Se ingresa en `/admin` y se envía una vez a `POST /api/admin/auth/login` mediante `X-Api-Key`. La API devuelve un JWT temporal, que el cliente mantiene en memoria y envía como `Authorization: Bearer`. Al recargar la página, el administrador debe autenticarse otra vez. Para la clave de evaluación y su configuración, consulta el README de la raíz.

## Comandos

```bash
pnpm test         # Ejecuta las pruebas de Vitest
pnpm test:watch   # Ejecuta Vitest en modo observador
pnpm lint         # Analiza el código con ESLint
pnpm format:check # Comprueba el formato con Prettier
pnpm format       # Aplica el formato con Prettier
pnpm build        # Compila la aplicación para producción
pnpm start        # Sirve la compilación de producción
```

La suite contiene 33 pruebas en 7 archivos. Cubre utilidades, cliente API, componentes de estado, formularios, seguimiento y el panel de administración.
