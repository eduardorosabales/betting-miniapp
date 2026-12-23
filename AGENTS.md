# `betting-miniapp` — Reglas del proyecto (AGENTS.md canónico)

Mini-App web (Telegram WebApp) del ecosistema **Betting Stats**. Las **reglas globales** viven en
`~/.gemini/AGENTS.md` / `~/.claude/CLAUDE.md` y **no se repiten aquí**. Gobierno y seguridad
(`CIBERSEGURIDAD.md`) en la raíz del workspace.

## Identidad

- **Qué es:** superficie visual embebida en Telegram WebApp. **Solo presenta y formatea**; toda la
  lógica de negocio vive en `betting-stats-bot` y se consume vía `/api/*`.
- **Stack:** HTML5 + CSS (en `index.html` y `assets/edge.css`) + **JavaScript vanilla** en `assets/*.js` (sin framework SPA) + Chart.js (CDN) +
  `telegram-web-app.js`. **Sin build step**: lo que se commitea es lo que se sirve.
- **Visibilidad:** **Public** ⇒ prohibición absoluta de credenciales hardcodeadas (`INV-MINI-10/11`).
- **Hosting:** **GitHub Pages** desde `main` → `https://bettingstatsbot.com/`
  (configurado como `web_app` en BotFather).
- **Storage cliente:** `sessionStorage` por defecto; `localStorage` **prohibido** salvo la excepción
  acotada del caché IA (`INV-MINI-04`).

## Reglas del proyecto (índice de invariantes)

Decisiones cerradas; si una propuesta contradice un invariante, **avisar y pedir confirmación**.
El extracto de seguridad se carga siempre; el repo es **público**: cero secretos, foco XSS.

- @docs/agent-rules/ciberseguridad.md (fuente canónica: `CIBERSEGURIDAD.md` en la raíz)

Estos no se cargan solos. **Léelos antes de tocar su tema:**

| Archivo | Cuándo |
|---|---|
| `docs/agent-rules/miniapp.md` (`INV-MINI-*`) | cualquier cambio en `index.html`, `record.html` o `assets/`: busca la función, la pestaña o el tema y lee enteros los que salgan |
| `docs/agent-rules/cross-repo.md` (`INV-XCUT-*`) | cualquier llamada a `/api/*`, un campo nuevo o los tipos de apuesta (`normalizaTipo`) |
| `DESIGN.md` | cualquier cambio visual o de texto |

Ejemplo: `grep -n "renderCalendario" docs/agent-rules/*.md`. Si dos chocan, manda el de fecha posterior.

## Restricciones explícitas

- ❌ No introducir un **build step** (Webpack/Vite/esbuild) ni un framework SPA (`INV-MINI-01`).
- ❌ No usar `localStorage` (vector XSS persistente) salvo la única excepción documentada del caché IA (`INV-MINI-04`).
- ❌ No introducir **credenciales hardcodeadas** ni archivos `.env`/sesiones en el repo (es **público**) (`INV-MINI-10/11`).
- ❌ No usar **eventos inline** en el HTML: todo por delegación de eventos (`INV-MINI-13`).
- ❌ No cambiar campos/tipos/endpoints del contrato `/api/*` sin coordinar con `betting-stats-bot` (`INV-MINI-06`/`INV-XCUT-01`).
- ❌ No mover la media query de escritorio (`@media(min-width:768px)`) fuera del final del `<style>` (`INV-MINI-12`).
- ❌ No añadir scripts inline ni orígenes externos sin actualizar la CSP en el mismo cambio (`INV-MINI-09/20`).
- ✅ Todo cambio en un `assets/*.js` propio sube su `?v=` en el HTML (`INV-MINI-28`).

## Mantenimiento

Al cerrar una decisión en producción, **registra proactivamente** el `INV-MINI-NN` (o el `INV-XCUT-NN`
correspondiente) en `docs/agent-rules/`, sin pedir confirmación para ese registro.
