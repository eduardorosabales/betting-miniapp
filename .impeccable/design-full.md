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

<!-- Generado con /impeccable document (modo scan) el 2026-12-15 a partir de index.html, assets/app.js,
     assets/edge.css y record.html. El código gana: si este archivo y el código discrepan, se corrige este.
     Reglas que obligan: INV-MINI-44 (sistema visual) e INV-MINI-12/13/16 en docs/agent-rules/. -->

## Overview

**Creative North Star: "El extracto de cuenta"**

La app se lee como el extracto de una cuenta de inversión, no como una casa de apuestas. Superficies grafito,
una sola familia tipográfica con cifras tabulares y un único acento índigo. El color con significado (verde,
rojo, ámbar) se reserva para lo que ganó, perdió o sigue pendiente; todo lo demás es tinta sobre grafito.
La cifra manda: cada pantalla abre con el número que responde «¿cómo voy?» y el resto lo explica.

Se rechaza a propósito la estética de casa de apuestas: neones, degradados en el texto, brillos, cuotas
gritonas y celebraciones. Tampoco es un panel de trading lleno de paneles: es una sola columna que se lee
de arriba abajo en el móvil, dentro de Telegram.

**Key Characteristics:**

- Grafito por capas (página, tarjeta, baldosa), sin sombras de profundidad salvo hojas y avisos flotantes.
- Inter con `tnum` en todo el documento: las columnas de cifras se alinean solas.
- Un acento índigo para acciones y foco; los colores semánticos no decoran.
- Hereda el modo claro u oscuro de Telegram sin cambiar el significado de ningún color.

## Colors

Paleta neutra fría con un acento único y tres colores de estado que no se usan para nada más.

### Primary

- **Índigo** (#7C83FF; claro #4F57E6): enlaces, foco (`:focus-visible`), pestaña activa, bordes de campo enfocado.
- **Índigo sólido** (#5B63F0; claro #4F57E6): fondo del botón principal, con texto blanco.

### Neutral

- **Grafito página** (#0B0C0E): fondo de página. En Telegram lo sustituye `secondary_bg_color`.
- **Grafito superficie** (#121418): barra inferior, barra lateral y hojas modales.
- **Grafito tarjeta** (#16181C): tarjetas. En Telegram, `section_bg_color`.
- **Grafito baldosa** (#1F2227): KPI y filas dentro de una tarjeta (tarjeta + 7 % de tinta en oscuro, 5 % en claro).
- **Tinta** (#F3F4F6), **tinta tenue** (#A1A6B0) y **tinta mínima** (#8A8F99): texto principal, secundario y de apoyo.

### Semantic

- **Verde ganada** (#3DD68C; claro #0A683B), **rojo perdida** (#FF6B6B; claro #B42026) y **ámbar pendiente**
  (#F5B54A; claro #8F5D00), cada uno con su fondo al 9–12 % para insignias.

**The Meaning Rule.** Verde, rojo y ámbar solo dicen ganada, perdida o pendiente. Una cifra neutra principal
(el ROI del héroe en positivo, un total) va en tinta, no en verde ni en índigo.

**The Same Meaning Rule.** En tema claro cambia el tono, nunca el significado: cada color semántico tiene su
variante clara que llega a 4,5:1 sobre blanco, y `--text-2` se corrige en código si el `hint_color` de Telegram no llega.

## Typography

**Única familia:** Inter (Google Fonts, `opsz` 14–32, pesos 400–700), con `system-ui, -apple-system, Segoe UI`
de respaldo. Elegida por el dueño (INV-MINI-44): neutra, legible a 12px y con cifras tabulares de verdad.

### Hierarchy

- **Hero** (650, 44px, 1.02, −0.035em): la cifra principal de la pantalla, una por vista.
- **Headline** (650, 22px, −0.025em): encabezado de sección; la segunda parte va en `<span>` tinta tenue, peso 500.
- **Metric** (650, 21px; 18px dentro de tarjeta): valores de KPI.
- **Title** (650, 16px): título de tarjeta.
- **Body** (400, 14px, 1.45): texto corrido; explicaciones a 13,5px con interlineado 1.6 y medida máxima de 68ch en escritorio.
- **Label** (500, 12,5px): etiquetas de KPI, ejes de gráfica a 11px. Nada por debajo de 11px.
- **Code** (monoespaciada del sistema, 12px): solo fragmentos de código dentro del texto de Patrones IA.

**The Tabular Rule.** `font-feature-settings: "cv11", "tnum"` va en `body`: toda cifra es tabular. Los negativos
llevan el signo menos tipográfico (−), no el guion.

**The 16px Field Rule.** Todo campo editable usa 16px, o iOS hace zoom al enfocarlo.

## Layout

- **Móvil (por defecto):** una columna, cabecera fija translúcida arriba y barra de 4 pestañas abajo
  (68px + zona segura). Tarjetas separadas 12px, relleno interno 18px.
- **Escritorio (≥768px):** barra lateral de 236px con el logo y la navegación; contenido centrado con
  máximo de 980px y márgenes de 32px. A partir de 1100px algunas rejillas pasan a más columnas.
- El bloque `@media(min-width:768px)` va siempre al final del `<style>` (INV-MINI-12).
- Objetivos táctiles de 44px como mínimo (chips, selectores, pestañas).

## Elevation & Depth

Plano por capas de tono: página, tarjeta y baldosa se distinguen por luminosidad y un borde de 1px
(blanco al 7 % en oscuro), no por sombras.

**Shadow Vocabulary**

- `0 1px 2px rgba(0,0,0,0.25), 0 10px 30px -12px rgba(0,0,0,0.45)` (`--shadow`): avisos flotantes (toast).
- `0 -10px 40px rgba(0,0,0,0.4)`: hoja modal inferior.
- `0 1px 2px rgba(0,0,0,0.18)`: chip de rango activo.

**The Flat Card Rule.** Las tarjetas no llevan sombra. Si algo necesita separarse, sube un escalón de tono.

## Shapes

Esquinas suaves y escalonadas por tamaño: 10px (piezas pequeñas), 14px (campos y baldosas), 20px (tarjetas),
26px (héroe) y píldora (999px) para botones, chips y avisos. La hoja modal usa 28px arriba y 20px abajo.

## Components

### Botón principal

Píldora índigo sólido, sin borde. Alto 46px, relleno horizontal 20px, 14px/600, texto blanco. Hover: brillo +6 %.
Activo: escala 0,97. Hay uno por pantalla como mucho («Registrar apuesta»).

### Chips de rango

Segmentos en píldora de 44px sobre una pista, texto tinta tenue 13px/550. El activo toma fondo de tarjeta,
tinta y la sombra mínima. Activo al tocar: escala 0,96.

### Tarjetas y KPI

Tarjeta grafito con borde de 1px, radio 20px y 18px de relleno. Los KPI de dentro son baldosas de radio 14px
con etiqueta arriba (12,5px/500, tinta tenue) y valor debajo (18px/650). El héroe es la única tarjeta con un
velo de índigo al 9 % que se funde con la tarjeta al 70 %.

### Campos

Fondo de tarjeta, borde de 1px, radio 14px, alto 46px, 16px. Foco: borde índigo al 40 % y anillo de 3px de
índigo tenue. Los errores se escriben junto al campo, en rojo.

### Navegación

Barra inferior de 4 grupos (Resumen, Gráficas, Historial y Análisis) (icono en cápsula de 48×30 + etiqueta de 12px). Inactivo: tinta mínima; activo:
tinta con la cápsula rellena. En escritorio pasa a la barra lateral, con filas de 44px.

### Hoja modal

Sube desde abajo (0,32s), ancho máximo 540px, fondo de superficie. Atrapa el foco, se cierra con Escape y
devuelve el foco a quien la abrió.

### Aviso flotante (toast)

Píldora invertida (fondo tinta, texto página) sobre la barra inferior, 14px/600. Confirma acciones
(«Valor de la unidad guardado», «Borrando…») y desaparece solo.

## Do's and Don'ts

### Do:

- **Do** abrir cada vista con la cifra que responde «¿cómo voy?» y explicar debajo.
- **Do** usar `var(--…)` para todo color: los temas de Telegram reescriben las variables en tiempo de ejecución.
- **Do** respetar `prefers-reduced-motion` y el modo `no-blur`: sin animaciones de desplazamiento ni de entrada.
- **Do** escribir en español de México, en segunda persona y sin jerga técnica en los errores.

### Don't:

- **Don't** teñir de verde, rojo, ámbar o índigo una cifra que no indica resultado ni acción.
- **Don't** usar degradados en el texto, brillos, neones ni texturas: es lo que la app evita parecer.
- **Don't** añadir una segunda familia tipográfica ni bajar de 11px.
- **Don't** poner sombras a las tarjetas ni manejadores de eventos en línea (`onclick=`, INV-MINI-13).
- **Don't** quitar ninguna métrica existente sin el visto bueno del dueño (INV-MINI-44).
