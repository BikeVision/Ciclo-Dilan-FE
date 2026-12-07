# AGENTS.md

Frontend-only landing for **Taller Dilan**, a bike and wheelchair repair shop in Yumbo,
Colombia. React 19 + Vite 8, plain CSS (no Tailwind/CSS-in-JS), no router, no state library.

The Django/DRF backend is a separate repo, `Ciclo-Dilan-BE`. Never add database, auth,
payment, or admin logic here. The landing is public; `/admin/*` is only planned and must
not be linked from the page.

## Commands

- `npm install`
- `npm run dev` — http://localhost:5173
- `npm run lint` — oxlint; there is no ESLint or Prettier
- `npm run build` — outputs to `dist/`
- `npm run preview` — serve the production build

There is no test runner. Verify with `npm run lint && npm run build`.

## Data / API boundary

- Components import catalog and business data from `src/api/catalog.js`, never directly
  from `src/data/`.
- `src/api/catalog.js` is the single swap point to the backend. Today it always re-exports
  the local data in `src/data/`, even when `VITE_API_URL` is set; the `fetchServicios` /
  `fetchNegocio` helpers in `src/api/client.js` are exported but currently unused. To
  connect the real API, change only this adapter (plus loading/error handling in components).
- `src/api/client.js` reads `VITE_API_URL` (trailing slashes trimmed) and is the only place
  for HTTP calls. See `README.md` for the planned endpoint contract.
- Vite env vars are build-time. Changing `VITE_API_URL` or `VITE_WHATSAPP_NUMBER` requires a
  new build/deploy.
- `src/data/*` is a visual bridge, not the source of truth.

## Product rules (easy to break)

- Brand is "Taller Dilan". The mechanic and story narrator is **Darwin**; do not rename him
  to Dilan (`src/data/site.js`).
- WhatsApp entry points are limited to three: the floating "¿Hablamos?" FAB, the "Pedir"
  button on each service card, and "Pedir" in the cart. Do not add WhatsApp links to the
  header, hero, story, contact section, lightbox, or mobile menu.
- All WhatsApp URLs and messages go through `src/lib/whatsapp.js`. The number comes from
  `VITE_WHATSAPP_NUMBER`; the fallback `573004567890` is a placeholder and the real number
  is still pending. Never hardcode a number elsewhere.
- Prices are COP with no decimals via `formatCOP`. A service with `price == null` shows
  "A cotizar", is excluded from totals, and adds "+ cotización" to the cart.
- Copy is Spanish (Colombia) with a direct, local tone. Do not translate it.
- Visual identity: forest green `#142d26`, lime `#a6cf45`, Poppins, "liquid glass" surfaces.
  Tokens/fonts live in `src/index.css`; section and responsive styles in `src/App.css`.

## Structure notes

- `src/App.jsx` composes Header, Hero, Services, Story, Contact, Footer, and WhatsAppFab.
- `Services.jsx` owns filter, cart, and lightbox state; `ServiceCard` and `CartBar` are
  presentational.
- Services are defined in `src/data/services.js` with images imported and mapped by id.
  Adding a service requires an image import, a map entry, and a list entry with
  `active: true`.
- `Hero.jsx` hardcodes `width="1310" height="904"`, and `App.css` sets
  `aspect-ratio: 1310 / 904` on `.hero-bike`. If you replace `src/assets/hero-bike.webp`,
  update both.
- There is no CI workflow; lint and build locally before pushing.

## Deploy

- Branch `main`, remote `https://github.com/BikeVision/Ciclo-Dilan-FE.git`.
- Every push to `main` auto-deploys on Vercel. Production:
  `https://ciclo-taller-dilan.vercel.app` (the old `https://ciclo-dilan-fe.vercel.app`
  308-redirects to it).
- `vercel.json` sets a 1-year immutable cache for `/assets/*`. Do not cache `index.html`:
  Vite asset names are hashed, but the HTML must be revalidated.
- Never commit `.env` or secrets. `.env.example` documents only the two public `VITE_*` vars.

## Verification checklist

- `npm run lint` and `npm run build` pass.
- No horizontal overflow at 360–390 px (mobile filters and the cart bar are the usual culprits).
- WhatsApp links only in the three allowed places above.
- Prices render as COP without decimals; quote-only services never inflate the total.
