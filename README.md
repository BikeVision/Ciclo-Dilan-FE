# Taller Dilan · Frontend

Landing pública del ciclo taller Taller Dilan (Yumbo, Valle del Cauca) y, más adelante, el panel de administración. Sitio de una página con anclas, catálogo de servicios, lista ligera y pedido por WhatsApp.

Este repo es solo el frontend. La lógica, la base de datos y el login viven en `Ciclo-Dilan-BE` (Django + DRF + Supabase/PostgreSQL).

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
| `VITE_WHATSAPP_NUMBER` | Número de WhatsApp, sin `+` ni espacios | `573001234567` |

En producción, `VITE_API_URL` apunta a la URL de Render. Vite inyecta estas variables en tiempo de build, así que un cambio exige nuevo despliegue.

## Comunicación con el backend

- Toda llamada HTTP pasa por `src/api/client.js`, que lee `VITE_API_URL`.
- `src/api/catalog.js` es el **puente local** mientras el backend no exista: entrega los datos de `src/data/` con la misma forma que tendrá la API.
- Cuando el BE exponga los endpoints, solo se cambia ese adaptador para consumir:

```text
GET /api/health/          API viva
GET /api/servicios/       catálogo público (solo activos)
GET /api/negocio/         textos, horario, WhatsApp, dirección, redes
POST /api/auth/login/     login del admin
CRUD /api/servicios/      solo con sesión
GET/POST /api/movimientos/ y /api/finanzas/resumen/   solo con sesión
```

La landing pública **no** muestra enlaces ni rutas de administración. El panel vivirá en `/admin/*`, con `/admin/login` como única ruta pública y el resto protegido.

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
- Los precios y textos base son un puente visual; la fuente de verdad será la API.
- No se suben secretos: `.env` está ignorado y `.env.example` solo documenta las variables.
