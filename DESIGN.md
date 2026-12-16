---
name: Betting Stats
description: Panel personal para registrar, medir y enseñar el rendimiento de un canal de apuestas.
colors:
  graphite-page: "#0B0C0E"
  graphite-surface: "#121418"
  graphite-card: "#16181C"
  graphite-tile: "#1F2227"
  ink: "#F3F4F6"
  ink-muted: "#A1A6B0"
  ink-faint: "#8A8F99"
  indigo-accent: "#7C83FF"
  indigo-solid: "#5B63F0"
  win-green: "#3DD68C"
  loss-red: "#FF6B6B"
  pending-amber: "#F5B54A"
typography:
  hero:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "44px"
    fontWeight: 650
    lineHeight: 1.02
    letterSpacing: "-0.035em"
    fontFeature: "\"cv11\", \"tnum\""
  headline:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 650
    letterSpacing: "-0.025em"
  metric:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "21px"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\""
  title:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 650
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 500
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "12px"
rounded:
  sm: "10px"
  md: "14px"
  lg: "20px"
  xl: "26px"
  pill: "999px"
spacing:
  tight: "8px"
  card-gap: "12px"
  card-pad: "18px"
  desktop-gutter: "32px"
components:
  button-primary:
    backgroundColor: "{colors.indigo-solid}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "46px"
  card:
    backgroundColor: "{colors.graphite-card}"
    rounded: "{rounded.lg}"
    padding: "18px"
  kpi-tile:
    backgroundColor: "{colors.graphite-tile}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  range-chip:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  range-chip-active:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
    height: "46px"
---

# Design System: Betting Stats

<!-- impeccable:design-map -->
Name: Betting Stats
Colors: primary: indigo-accent #7C83FF; neutral: graphite-page #0B0C0E; semantic: win-green #3DD68C; primary: indigo-solid #5B63F0; neutral: graphite-card #16181C; neutral: ink #F3F4F6 (+2 more in the sidecar)
Fonts: Inter (hero, headline, metric, title, body, label); ui-monospace (code)
Type sizes: hero 44px, headline 22px, metric 21px, title 16px, body 14px, label 12.5px, code 12px
Spacing: tight 8px, card-gap 12px, card-pad 18px, desktop-gutter 32px
Radius: sm 10px, md 14px, lg 20px, xl 26px, pill 999px
North Star: "El extracto de cuenta"
Rules:
- The Meaning Rule. Verde, rojo y ámbar solo dicen ganada, perdida o pendiente.
- The Same Meaning Rule. En tema claro cambia el tono, nunca el significado: cada color semántico tiene su variante clara que llega a 4,5:1 sobre blanco.
- The Tabular Rule. `font-feature-settings: "cv11", "tnum"` va en `body`: toda cifra es tabular.
- The 16px Field Rule. Todo campo editable usa 16px, o iOS hace zoom al enfocarlo.
- The Flat Card Rule. Las tarjetas no llevan sombra.
Don't:
- Don't teñir de verde, rojo, ámbar o índigo una cifra que no indica resultado ni acción.
- Don't usar degradados en el texto, brillos, neones ni texturas: es lo que la app evita parecer.
- Don't añadir una segunda familia tipográfica ni bajar de 11px.
- Don't poner sombras a las tarjetas ni manejadores de eventos en línea (`onclick=`, INV-MINI-13).
- Don't quitar ninguna métrica existente sin el visto bueno del dueño (INV-MINI-44).
Do:
- Do abrir cada vista con la cifra que responde «¿cómo voy?» y explicar debajo.
- Do usar `var(--…)` para todo color: los temas de Telegram reescriben las variables en tiempo de ejecución.
- Do respetar `prefers-reduced-motion` y el modo `no-blur`: sin animaciones de desplazamiento ni de entrada.
- Do escribir en español de México, en segunda persona y sin jerga técnica en los errores.
Components (10): Botón principal, Chips de rango, Tarjetas y KPI, Campos, Navegación, Hoja modal, Aviso flotante (toast), Tarjeta con KPI, Campo, Insignias de resultado
Full: .impeccable/design-full.md (read a section when you need its detail)
