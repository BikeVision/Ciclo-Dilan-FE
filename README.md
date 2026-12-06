# Taller Dilan · Landing

Landing pública del ciclo taller Taller Dilan (Yumbo, Valle del Cauca). Sitio de una sola página con anclas, catálogo de servicios, lista ligera y pedido por WhatsApp.

## Stack

- React 19 + Vite 8
- CSS propio con estética “liquid glass”
- Sin backend: los datos públicos viven en `src/data/`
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

El número de WhatsApp se toma de `VITE_WHATSAPP_NUMBER` (formato internacional, sin `+` ni espacios).
Copia `.env.example` a `.env` o define la variable en Vercel. Si no existe, se usa el número de demostración.

## Estructura

```text
src/
  assets/            Logo, render del héroe, fotos y fuentes
  components/        Header, Hero, Servicios, lista, El taller, Contacto, Footer
  data/              site.js (negocio) y services.js (catálogo)
  lib/               whatsapp.js (mensajes y enlaces) e iconos
  App.jsx            Composición de la landing
  index.css          Tokens, tipografía, vidrio y botones
  App.css            Secciones y responsive
```

## Notas

- No hay enlaces ni rutas de administración en la página pública.
- El botón de WhatsApp arma el mensaje de un servicio o de la lista completa con el total aproximado.
- Los assets llevan hash de Vite y `vercel.json` los marca como cacheables por un año; `index.html` se revalida en cada despliegue.
