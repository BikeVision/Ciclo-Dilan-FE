# Taller Dilan · Frontend

Landing pública del ciclo taller Taller Dilan (Yumbo, Valle del Cauca) y panel de administración. Sitio de una página con catálogo de servicios, lista de pedido y WhatsApp.

La lógica, persistencia, autenticación e imágenes viven en `Ciclo-Dilan-BE` (Django + Supabase/PostgreSQL).

## Stack

- React 19 + Vite 8
- CSS propio con estética “liquid glass”
- Sin base de datos ni lógica de negocio en el navegador
- Deploy en Vercel desde la rama `main`

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

```bash
npm run lint
npm run build
```

## Configuración

Copia `.env.example` a `.env` y ajusta las variables:

| Variable | Uso | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base del backend, sin slash final | `http://127.0.0.1:8000` |

El número del negocio se configura en el backend. En producción, `VITE_API_URL`
debe apuntar a la URL de Render y el backend debe permitir el origen de Vercel
en `CORS_ALLOWED_ORIGINS`. Vite inyecta la URL en tiempo de build, así que un
cambio exige nuevo despliegue del frontend.

## Comunicación con el backend

- Toda llamada HTTP pasa por `src/api/client.js`, que lee `VITE_API_URL`.
- Los botones de WhatsApp (servicio, lista y contacto general) solicitan el
  enlace a `POST /api/whatsapp/link/`; el navegador abre el enlace devuelto.
- `CatalogProvider` carga servicios y datos del negocio una sola vez (dos
  solicitudes en total) y comparte el resultado con las secciones públicas.
- El panel guarda el token en `sessionStorage` y lo envía como
  `Authorization: Bearer <token>` en cada operación privada.

Endpoints (API REST propia en Django; no hay Swagger, la referencia es esta lista
y `Ciclo-Dilan-BE/config/urls.py`):

```text
Públicos
GET    /api/health/                            estado del servidor
GET    /api/servicios/                         catálogo y categorías
GET    /api/negocio/                           datos, textos y redes del negocio
POST   /api/whatsapp/link/                     arma el enlace wa.me del pedido

Autenticación
POST   /api/auth/login/                        devuelve token y usuario
GET    /api/auth/me/                           valida el token vigente
POST   /api/auth/logout/                       cierre de sesión (compatibilidad)
PUT    /api/auth/profile/                      cambia nombre y usuario
POST   /api/auth/change-password/              cambia la contraseña

Panel (requieren token Bearer)
GET    /api/admin/servicios/                   listar servicios
POST   /api/admin/servicios/                   crear servicio
PATCH  /api/admin/servicios/<id>/              actualizar servicio
DELETE /api/admin/servicios/<id>/              eliminar servicio
POST   /api/admin/servicios/<id>/imagen/       cargar o reemplazar foto
GET    /api/admin/negocio/                     leer todo el contenido
PUT    /api/admin/negocio/                     guardar textos, datos y redes
GET    /api/admin/movimientos/                 listar ingresos/gastos con filtros
POST   /api/admin/movimientos/                 registrar ingreso o gasto
DELETE /api/admin/movimientos/<id>/            eliminar movimiento
GET    /api/admin/finanzas/resumen/?days=30    resumen para tarjetas y gráfica
```

El panel usa `/login` y `/admin`; todas las operaciones privadas requieren un
token. En el formulario de servicio se puede tomar una foto desde el móvil o
elegirla de la galería/archivos. El backend aplica los límites y la optimización
de imagen. La sección de Finanzas arranca vacía: no se cargan movimientos de
ejemplo, así que el primer ingreso o gasto lo registra el administrador.

## Estructura

```text
src/
  api/               client.js (HTTP) y catalog.js (puente local)
  assets/            Logo, render del héroe, fotos y fuentes
  components/        Header, Hero, Servicios, lista, El taller, Contacto, Footer
  data/              site.js (negocio) y services.js (catálogo base)
  lib/               whatsapp.js (mensajes y enlaces) e iconos
  App.jsx            Composición de la landing
  index.css          Tokens, tipografía, vidrio y botones
  App.css            Secciones y responsive
```

## Deploy

Vercel publica automáticamente cada push a `main`. Los assets llevan hash de Vite y `vercel.json` los marca como cacheables por un año; `index.html` se revalida en cada despliegue.

## Notas

- Los accesos directos a WhatsApp son el botón flotante “¿Hablamos?”, el botón “Pedir” de cada servicio y el botón “Pedir” de la lista.
- El backend es la fuente única del número de WhatsApp; no configures un número duplicado en Vercel.
- La API es la fuente de verdad del catálogo y del contenido. `src/data/` solo se usa como respaldo visual cuando no hay `VITE_API_URL` o para asociar imágenes por código de servicio; no contiene movimientos financieros ni datos de prueba.
- No se suben secretos: `.env` está ignorado y `.env.example` solo documenta las variables.
