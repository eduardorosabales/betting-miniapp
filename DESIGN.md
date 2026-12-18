---
name: Betting Stats
description: Las cifras de un canal de apuestas leídas como el gráfico de transmisión de un partido de futbol en la tele.
world: "seed:9bf8b7a52c727f3d"
colors:
  pitch: "#0B2A1F"
  pitch-2: "#123A2B"
  pitch-3: "#194A37"
  pitch-band: "#0E3325"
  pitch-nav: "#071C14"
  chalk: "#F2F4EF"
  chalk-2: "#B4D6C2"
  chalk-3: "#9CC4AD"
  broadcast-yellow: "#E8C400"
  broadcast-yellow-hover: "#F5D21A"
  on-yellow: "#111111"
  win-dark: "#4ADE80"
  loss-dark: "#FF8E82"
  pend-dark: "#F59A45"
  on-pend: "#1A1204"
  light-ground: "#E2E8DE"
  light-card: "#F2F4EF"
  light-card-2: "#E6ECE2"
  light-text-2: "#3D584C"
  light-text-3: "#4F6A5E"
  win-light: "#11703A"
  loss-light: "#B42026"
  pend-light: "#8A5A00"
  light-win-cell: "#DCEADF"
  light-loss-cell: "#F2E0DE"
  dark-loss-cell: "#5A2620"
typography:
  display:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "96px"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  board:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "60px"
    fontWeight: 800
    lineHeight: 0.95
  metric:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1
  headline:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.04em"
  title:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    letterSpacing: "0.04em"
  button:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    letterSpacing: "0.04em"
  label:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    letterSpacing: "0.05em"
  body:
    fontFamily: "Saira, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\""
  caption:
    fontFamily: "Saira, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 600
  meta:
    fontFamily: "Saira, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  field:
    fontFamily: "Saira, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 500
  row-figure:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 800
  score:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 800
  figure:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 800
  panel-figure:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "26px"
    fontWeight: 800
  logo:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "28px"
    fontWeight: 800
  glyph:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "32px"
    fontWeight: 800
  metric-desktop:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 800
  metric-large:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "36px"
    fontWeight: 800
  capital:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 800
  display-compact:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "44px"
    fontWeight: 800
  display-narrow:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "56px"
    fontWeight: 800
  display-desktop:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "112px"
    fontWeight: 800
  display-record:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "120px"
    fontWeight: 800
rounded:
  none: "0px"
spacing:
  seam: "2px"
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "16px"
  xl: "22px"
  target: "44px"
components:
  bug-name:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.pitch}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    height: "38px"
    padding: "0 12px"
  bug-score:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.on-yellow}"
    rounded: "{rounded.none}"
    height: "38px"
    padding: "0 12px"
  bug-canal:
    backgroundColor: "{colors.pitch-3}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.none}"
    height: "38px"
    padding: "0 12px"
  button-primary:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.pitch-2}"
    textColor: "{colors.chalk}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    height: "48px"
  card:
    backgroundColor: "{colors.pitch-2}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.none}"
    padding: "14px 16px 16px"
  card-rotulo:
    backgroundColor: "{colors.pitch-band}"
    textColor: "{colors.chalk}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
    height: "42px"
  section-slate:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.pitch}"
    typography: "{typography.headline}"
    rounded: "{rounded.none}"
    padding: "7px 14px 6px"
  chip:
    backgroundColor: "{colors.pitch-2}"
    textColor: "{colors.chalk-2}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
  chip-active:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.on-yellow}"
  status-tab:
    backgroundColor: "{colors.win-dark}"
    textColor: "{colors.on-yellow}"
    rounded: "{rounded.none}"
    size: "34px"
  number-cell:
    backgroundColor: "{colors.pitch-2}"
    textColor: "{colors.chalk}"
    typography: "{typography.metric}"
    rounded: "{rounded.none}"
    padding: "12px 16px 14px"
  input:
    backgroundColor: "{colors.pitch-3}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.none}"
  nav-bar:
    backgroundColor: "{colors.pitch-nav}"
    textColor: "{colors.chalk-2}"
    typography: "{typography.label}"
    height: "64px"
---

# Design System: Betting Stats

<!-- Mundo «Marcador de tele» (INV-MINI-51, 2026-12-16), sembrado desde seed:9bf8b7a52c727f3d. Sustituye por completo al sistema anterior (Inter, grafito e índigo, tarjetas redondeadas; INV-MINI-44). Fuente de verdad: la capa «Marcador de tele» al final del <style> de index.html, el <style> de record.html y assets/app.js. -->

## Overview

**Creative North Star: "Marcador de tele"**

Las cifras del canal se leen como el gráfico de transmisión de un partido de futbol en la tele mexicana: barras sólidas de color, mayúsculas condensadas y un marcador siempre visible arriba. El dueño abre la app de noche, con partidos en curso, y en un vistazo sabe si va arriba o abajo: el marcador inclinado dice el récord, el neto total ocupa el ancho de la pantalla y una franja de tres cifras debajo completa la lectura. Nada flota, nada brilla: el gráfico de tele es plano, de bordes rectos y contraste duro, y así es todo el sistema.

La carcasa es verde de cancha en los dos temas: cabecera, barra de navegación y rótulos de tarjeta no cambian al pasar a claro, igual que el grafismo de una transmisión no cambia según la sala. El contenido es lo que cambia: verde de cancha en oscuro, tiza en claro. El amarillo de transmisión es la única voz de acento y nunca habla de datos; marca lo seleccionado, la acción principal y lo que cambió. Verde, rojo y ámbar existen solo para decir ganada, perdida y pendiente.

Rechaza expresamente el tablero fintech oscuro de tarjetas redondeadas grafito con acento índigo e Inter (el sistema anterior), las tarjetas iguales en rejilla, los iconos y adornos de relleno, los emojis y los textos de plantilla.

**Key Characteristics:**
- Carcasa verde de cancha fija en claro y oscuro; tiza para el texto.
- Amarillo de transmisión solo para selección, acción principal y cambio; nunca como color de un dato.
- Esquinas rectas en todo el sistema y ninguna sombra; el único relieve es el contorno de foco.
- Saira Condensed en mayúsculas para cifras, títulos, etiquetas y botones; Saira para el texto corrido.
- Franjas de cifras: celdas sobre el fondo separadas por costuras de 2px.
- Marcador y cifra protagonista inclinados (skewX), como un rótulo de transmisión.

## Colors

Una paleta de transmisión: verde de cancha profundo, tiza, un amarillo que señala y tres colores de resultado que solo informan.

### Primary
- **Verde de cancha** (#0B2A1F): carcasa de la app en los dos temas: cabecera, fondo del tema oscuro, rótulos de tarjeta y de tabla en claro, título de la hoja modal, login web. En claro es también el color del texto y del foco.
- **Banda de cancha** (#123A2B): superficie de tarjeta y de celdas en oscuro; botón de recargar y cierre del modal sobre la cabecera.
- **Cancha alta** (#194A37): segunda superficie en oscuro (`--card2`: campos, baldosas dentro de tarjeta), tramo «canal» del marcador, selector de mes, barra de desplazamiento.
- **Rótulo profundo** (#0E3325): banda del rótulo de tarjeta, cabecera de tabla y resumen de tarjetas plegables en oscuro (en record.html es `--band`).
- **Verde de navegación** (#071C14): barra inferior y barra lateral de escritorio.

### Secondary
- **Amarillo de transmisión** (#E8C400, texto #111111 encima): récord del marcador, botón principal («Nueva apuesta», «Guardar», CTA del récord), contorno de 2px del aviso de filtro, pestaña activa de la barra inferior y su filete, subrayado de la pestaña activa en oscuro, foco en oscuro, filete superior del aviso, barra de carga, botón «Deshacer» del aviso, selección de texto. Hover del botón principal: #F5D21A (`--hl-hover`). Relleno amarillo macizo solo en la acción principal: uno por pantalla. Lo seleccionado **no** es amarillo (INV-MINI-62): va en tiza.

### Tertiary (resultado)
- **Ganada** (#4ADE80 oscuro / #11703A claro), **Perdida** (#FF8E82 oscuro / #B42026 claro), **Pendiente** (#F59A45 oscuro, un naranja que no se confunde con el amarillo de selección / #8A5A00 claro). Se usan como texto de cifra con signo, como relleno de la pestaña de estado, de la pastilla de cambio a 7 días, de los rótulos de Patrones IA y del aviso de datos viejos, y como contorno de 2px de la racha y de la etiqueta «Vencida». Sobre su relleno el texto es #111111 en oscuro y #FFFFFF en claro (`--on-sem`); sobre el naranja de pendiente de los botones del aviso de datos viejos, #1A1204 (`--on-pend`). El cobro posible de una pendiente va en texto neutro. Celdas de calendario: tinte del 24 % del color de resultado sobre `--card2`, salvo el día en pérdida en oscuro, que lleva un rojo oscuro propio (#5A2620; la mezcla con el verde salía oliva).

### Neutral
- **Tiza** (#F2F4EF): texto en oscuro; texto de la carcasa en ambos temas; superficie de tarjeta en claro; fondo del rótulo de sección en oscuro y del tramo «nombre» del marcador; **relleno de lo seleccionado** (`--sel`, con `--on-sel` = color del fondo encima): chips, rangos, segmentados, día elegido del calendario, entrada activa de la barra lateral. En claro `--sel` es el verde de cancha con texto claro.
- **Tiza verde** (#B4D6C2): texto secundario en oscuro y sobre la carcasa (saludo, «Actualizado…», pestañas inactivas de la barra).
- **Tiza apagada** (#9CC4AD): texto terciario, marcas de eje y línea base de los campos en oscuro.
- **Suelo claro** (#E2E8DE), **tarjeta clara** (#F2F4EF), **tarjeta clara 2** (#E6ECE2): superficies del tema claro; no hay blanco puro.
- **Texto claro 2/3** (#3D584C / #4F6A5E): secundario y terciario en claro.
- **Rejilla de gráfica:** tiza al 7 % en oscuro, verde de cancha al 8 % en claro. Bordes finos: tiza al 10 % / cancha al 12 %.
- **Rampas categóricas** (gráfica por tipo, `TIPO_MIX_OSCURO` / `TIPO_MIX_CLARO` en app.js): siete pasos de tiza a cancha (#F2F4EF → #24503E en oscuro; #0B2A1F → #BFD9CA en claro), sin verde de resultado, rojo ni amarillo.

### Named Rules
**The Yellow Is Not Data Rule.** El amarillo de transmisión marca lo elegido, la acción principal y lo que cambió; ninguna cifra, barra o serie de gráfica se pinta en amarillo (`.accent` en cifras cae a `--text`; la barra de Kelly es tiza en oscuro y verde de cancha en claro). En claro, lo que en oscuro sería amarillo como subrayado o foco pasa a verde de cancha.

**The Result Colors Only Rule.** Verde, rojo y ámbar significan ganada, perdida y pendiente, y nada más; un neto positivo protagonista (héroe, neto del mes, neto total, KPI «Neto») se escribe en tiza y solo el negativo va en rojo (`netColor()`); verde y rojo quedan para variaciones pequeñas con signo, filas y resultados. El ROI es una de esas cifras con signo: va en verde o rojo también junto al neto en tiza (héroe, tablero del mes), porque es la tasa y no el protagonista. El riesgo (peor racha, peor caída) va siempre en tiza: no es un resultado. Una cifra se muestra con la misma precisión en todas las pantallas (hasta 2 decimales; las celdas del calendario abrevian); el % de acierto lleva siempre 1 decimal.

**The Fixed Shell Rule.** Cabecera, barra de navegación y rótulos son verde de cancha en los dos temas; el tema solo cambia el contenido.

## Typography

**Display / Label Font:** Saira Condensed 600/700/800 (respaldo Arial Narrow), autoalojada en `assets/fonts/`. Cifras, títulos, etiquetas, botones y pestañas, en mayúsculas con tracking positivo: es la letra del grafismo deportivo.
**Body Font:** Saira variable 100–900 (respaldo system-ui), autoalojada. Texto corrido, filas y ayudas. Cifras tabulares en todo `body` (`tnum`).

Los nombres de variables `--font-head`, `--font-num`, `--font-body` y `--card2` se conservan porque el JS los usa en estilos en línea.

### Hierarchy
- **Display** (800, 96px, interlineado 0.92, −0.01em, inclinada −8°; 112px en escritorio): el neto total del Resumen y el ROI del récord público. Una por pantalla.
- **Board** (800, 60px, 0.95, inclinada −8°): el neto del mes en el tablero del calendario.
- **Metric** (800, 30px en el héroe, 34px en escritorio; 26px en paneles de KPI y celdas del tablero; 18–20px en filas): cifras de franjas y listas.
- **Headline** (800, 18px, 0.04em, mayúsculas; 26px en escritorio): rótulo de sección suelto.
- **Title** (800, 17px, 0.04em, mayúsculas): rótulo de tarjeta; título del modal a 20px; nombre del marcador a 20px y récord a 22px; en el récord público, títulos de tarjeta a 20px (22px desde 640px) y el botón de llamada a la acción en 800 18px.
- **Button** (800, 17px, 0.04em, mayúsculas).
- **Label** (700, 13px, 0.05em, mayúsculas): etiquetas de campo, barra de navegación, cabecera de tabla. Las etiquetas de cifra bajo una celda van en Saira 13px, sin mayúsculas, en texto secundario.
- **Body** (400–600, 15px, 1.5): texto corrido; ayudas largas limitadas a 68ch en escritorio (54ch en las notas del récord público, que con Saira son ~75 caracteres).
- **Escala de datos** (INV-MINI-59, sin medios píxeles): caption 12px (etiquetas de estado, subtítulos de tabla), label 13px, meta 14px (línea de liga y mercado), body 15px, field 16px (campos y chips), headline/title 17–18px, row-figure 20px (cifra de fila), score 22px (récord del marcador), figure 24px, panel-figure 26px, logo 28px, metric 30px, glyph 32px, metric-desktop 34px, metric-large 36px, capital 40px, display-compact 44px y display-narrow 56px (neto en anchos estrechos), board 60px, display 96px, display-desktop 112px, display-record 120px. Un tamaño nuevo entra aquí antes que en el CSS.
- **Combinaciones de peso fuera de la jerarquía** (INV-MINI-60, deliberadas): saludo de cabecera y rótulo de cifra del récord en Saira 400 13px; neto de «Forma reciente» en Saira 600 13px; equivalente en dinero en condensada 400 12px (bajo una cifra) o 450 13px (en línea); récord de «Forma reciente» (3–2) en Saira 650 22px; variación «en 7 días» en condensada 700 15px y neto de fila en condensada 800 15px; nombre del partido en fila en Saira 600 15px; chips de subpestaña y de canal en condensada 700 16px en mayúsculas; rótulo del canal en el marcador y antetítulo del récord en condensada 700 14px en mayúsculas; subtítulo «últimos N de M» en Saira 600 14px; en Historial, línea de lo apostado bajo la cifra en Saira 400 12px (caption) y cifra de una pendiente en condensada 600 20px (row-figure, más ligera que la de una resuelta); etiqueta de la barra lateral de escritorio en condensada 550 15px; letra de la marca de estado en condensada 800 a 18px en filas, 14px en la tabla y 13px en la leyenda; «Liquidar» en condensada 700 14px en mayúsculas; cuenta dentro de un chip en condensada 800 16px; «1u vale $100» en condensada 700 15px; texto de las leyendas en Saira 400 13px (Historial) y 12px (calendario); número del día del calendario en Saira 550 13px, día de la semana en Saira 500 12px y neto de la celda en condensada 800 13px; «Neto del mes» en condensada 700 14px en mayúsculas y el mes del selector en condensada 800 20px; fecha vencida en Saira 650; atajos de teclado en condensada 700 12px; cuerpo de la tabla de escritorio en Saira 400 14px (meta). El tamaño sigue la escala; el peso y la familia dependen del papel del texto. Una combinación nueva se añade aquí.

## Layout

Una columna en móvil con relleno lateral de 16px (`.content` 14px 16px 20px); en escritorio (≥768px) contenido de máximo 980px, barra lateral fija de 236px y relleno de 32px. Las franjas de cifras van a sangre (márgenes negativos de 16px, 20px en escritorio) y se separan con costuras de 2px del color del suelo, nunca con bordes. El tablero del mes es una rejilla de 3 columnas con la celda principal a todo el ancho. Barra inferior de 64px más el área segura. Objetivos táctiles de 44px como mínimo, botones de 48px y campos a 16px de letra. Ritmo vertical: 14px entre tarjetas, 18–22px tras pestañas y fila de acciones. El Wager Log pasa a tabla a partir de 1100px.

## Elevation & Depth

Sistema plano. No hay sombras: una regla global anula `box-shadow` en todo elemento salvo el que tiene foco, y `--shadow` vale `none`. La profundidad sale del tono: suelo, tarjeta y segunda superficie (`--bg` → `--card` → `--card2`) y de las bandas llenas de la carcasa. Tampoco hay `backdrop-filter`, brillos ni degradados de texto.

**Shadow Vocabulary:** ninguna. El único relieve es el contorno de foco: 3px sólido amarillo con 2px de separación en oscuro, verde de cancha en claro.

**The Flat Broadcast Rule.** Si algo parece flotar, sobra: se separa por tono o por una costura de 2px, nunca por sombra.

## Shapes

Esquinas rectas en todo el sistema: una regla global pone `border-radius: 0` a todo elemento y los tokens `--radius-*` valen 0 (se conservan por compatibilidad con el JS). Las cajas no llevan borde; son barras llenas. Las líneas que quedan son funcionales: filete de 1px entre filas de una lista, línea base de 2px en los campos, subrayado de 3px en la pestaña activa, filete superior de 3px en la barra inferior y en el aviso. La forma propia del mundo es el paralelogramo: marcador, rótulo de sección suelto, logo del login y cifra protagonista se inclinan con `skewX` (−10° rótulos, −8° cifras).

## Components

### Marcador (signature)
El rótulo del partido, arriba de cada pantalla y del récord público. Tres tramos pegados en un paralelogramo de 38px (42px en el récord) inclinado −10°: nombre en tiza sobre verde de cancha, récord W–L en amarillo con texto negro, canal en cancha alta con tiza. Debajo, saludo y «Actualizado…» en tiza verde a 13px. Sin avatar. En escritorio sustituye al logo de la barra lateral.

### Buttons
Barras llenas en mayúsculas condensadas, 48px de alto, sin borde. **Principal:** amarillo con texto negro (hover #F5D21A); uno por pantalla o por hoja. **Secundario:** superficie de tarjeta con texto normal, hover a `--card2`. **Fantasma:** `--card2`. **Peligro** (Ventaja real): relleno de pérdida. Los botones de acción se colocan lado a lado con costura de 2px. Los enlaces de acción van en mayúsculas condensadas, en tiza y subrayados con 3px de amarillo, en los dos temas (INV-MINI-62): nunca texto amarillo. Con dos herramientas en una pantalla (Simulador e interés compuesto), solo la principal va en amarillo; la otra usa el secundario.

### Chips y pestañas
Selectores de rango, filtros y controles segmentados: celdas cuadradas en mayúsculas 16px sobre la tarjeta, con 2px entre ellas; el elegido va **relleno de tiza con el texto del fondo** (INV-MINI-62, decisión del dueño; en claro, verde de cancha con texto claro) y en peso 700 igual que sin elegir. El amarillo queda para la acción principal y para el foco (`:focus-visible`, 3px). Un solo amarillo macizo por pantalla (la acción principal); el resto de botones van sobre `--card2`. Un par de opciones excluyentes en un formulario (la hoja de la unidad: «Mantener / Recalcular») es un control segmentado de dos celdas, con la explicación de la opción elegida debajo. Subpestañas (General / 7 días): texto en mayúsculas 16px con subrayado de 3px, amarillo en oscuro y verde de cancha en claro.

### Cards
Cuerpo plano (`--card`, sin borde, relleno 14px 16px 16px) cuyo primer hijo es un **rótulo de transmisión**: banda a sangre de 42–44px, rótulo profundo en oscuro y verde de cancha en claro, título en tiza en mayúsculas condensadas y, si hay, una cifra resumen a la derecha en tiza verde. Las tarjetas plegables de Ventaja real usan el mismo rótulo en su `summary`.

### Rótulo de sección suelto
Los títulos fuera de tarjeta son una pizarra inclinada −10°: fondo tiza con texto cancha en oscuro, fondo cancha con texto tiza en claro; el complemento entre paréntesis va en tono apagado.

### Franjas de cifras
Una apuesta pendiente, en cualquier lista, lleva «1u @ cuota» como cifra principal y «cobro posible X» pequeño debajo: el sitio grande de una fila resuelta es su neto, y el cobro posible ahí se leía como ganancia. **«Cobro» es siempre lo recibido** (INV-MINI-60): perdida 0u, nula lo apostado, ganada lo cobrado; en una pendiente, el cobro posible atenuado y rotulado. La hoja Liquidar enseña las tres salidas en la misma base, el neto, y debajo lo que se recibe («+1.95u · recibes 2.95u», «−1u · recibes 0u», «0u · se devuelve 1u»). La pestaña 7 días usa el tablero del mes (neto al frente, tiras de cifras), no una rejilla de tarjetas iguales. En la tabla de escritorio, partido y mercado ocupan hasta dos renglones (el texto entero en el title) y las acciones tienen huecos fijos para que los lápices se alineen. Deportes y Tipos usan la misma tabla (récord con % de acierto, ROI y neto) y marcan el mejor y el menor ROI en su fila con una etiqueta de contorno, sin tarjetas que repitan la cifra.

Celdas sobre el fondo con costuras de 2px: tres cifras del héroe, tablero del mes, rejillas de capital y Kelly dentro de tarjeta (a sangre), KPI y CLV del récord público. Cifra arriba en condensada 800, etiqueta debajo a 13px. Nunca cajas anidadas con borde.

### Marca de estado
Pestaña cuadrada de 34px con una letra en condensada 800: **G** ganada (verde), **P** perdida (rojo), **J** pendiente por jugarse (ámbar), **N** nula (`--card2`, texto secundario). La pendiente **vencida, sin liquidar** no lleva letra (una «V» se leía «victoria»): lleva un **reloj** en la pestaña ámbar y su **fecha en ámbar** en la meta de la fila (INV-MINI-61). Lleva `aria-label` con el estado. La leyenda va donde aparecen las marcas (Pendientes, Historial, Calendario). Una liquidación que no se guardó añade la etiqueta roja «No se guardó» junto al nombre. Cada leyenda nombra solo las marcas que hay en pantalla. En el calendario, donde las letras chocarían con los días de la semana (J jueves), la pendiente es un cuadro ámbar hueco y la vencida, el mismo reloj ámbar.

**Meta de una apuesta** (INV-MINI-61): un solo orden en toda la app, `fecha · deporte · mercado` (Historial, Resumen, 7 días y el detalle del calendario). En Historial ordenado por fecha, la fecha ya está en la cabecera del día y no se repite. Un parlay se titula «Parlay de N» y su meta dice «N patas»; si las patas son de varios deportes, el deporte es «Multideporte», también en la hoja de edición (en solo lectura). En escritorio (≥1024px), una pendiente va en una línea: monto · cobro posible · Liquidar; por eso Pendientes ocupa todo el ancho del Resumen (INV-MINI-62). En el móvil la meta de una pendiente no se corta (el mercado es la apuesta). Una pata de parlay se lee igual en Resumen y en la hoja de edición: partido · fecha · deporte · mercado @ cuota. La racha actual es una línea («Ahora: 3 ganadas seguidas») dentro de Forma reciente.

**Calendario** (INV-MINI-61): el día en ganancia o en pérdida lleva una franja maciza de 5px abajo, en verde o rojo (3:1 frente a la celda neutra), sobre un tinte del 24%; la cifra del día va en color de texto y el signo dice la dirección. En oscuro el día en pérdida lleva un rojo oscuro propio (#5A2620). Las muestras de la leyenda copian las celdas (tinte y franja, relleno neutro, contorno de hoy; sin «Día futuro»). El día elegido se rellena de tiza (cancha en claro) con el texto del fondo y conserva su franja, separada por un filete de 2px del color del fondo (INV-MINI-62). El detalle del día dice «1 ganada · 1 perdida» (sin ceros) y sus filas no repiten la fecha.

### Inputs
Fondo hundido (`--card2`), sin borde salvo la línea base de 2px en tono terciario; con foco, la línea se pinta de amarillo (verde de cancha en claro). Etiquetas en mayúsculas condensadas 13px. Texto a 16px. Los radios sueltos son cuadrados (contorno de 2px y cuadro amarillo al marcarse); dos opciones excluyentes van como control segmentado (ver Chips). Un error de campo va debajo del campo, en rojo y con `aria-invalid`, en todos los formularios (también el simulador y el interés compuesto); nunca en un `alert()`. Si una opción no se puede deshacer, no va marcada por defecto.

Historial: «Sin liquidar N» como filtro de estado y el deporte en un desplegable, en una sola fila; el orden en un desplegable dentro de la banda del conteo (en escritorio ordenan las cabeceras de la tabla); la leyenda de letras al pie de la lista. En móvil, Liquidar y editar van a la derecha de la fila; solo en el lote de vencidas bajan a su propia línea. Con cualquier filtro puesto, «Quitar filtros (n)» va en su propia línea bajo el conteo y no cuenta el filtro de la banda (vencidas, rachas, sin cuota de cierre), que tiene su propia salida (INV-MINI-62); la cuenta de «Sin liquidar» respeta el deporte elegido; con una sola página no hay paginador. El filtro «sin cuota de cierre» que abre Ventaja incluye solo resueltas (una pendiente aún no puede tenerla). La leyenda del calendario nombra solo los estados presentes en el mes.

### Navigation
Barra inferior verde de navegación, etiqueta en mayúsculas 13px e icono de 24px (los únicos iconos son los que nombran una acción o un destino). La activa: texto amarillo, filete superior amarillo y fondo verde de cancha. En escritorio es una barra lateral de 236px con la entrada activa en tiza llena y texto verde de cancha (INV-MINI-62).

### Hoja modal, aviso y carga
Hoja con cuerpo de tarjeta y cabecera verde de cancha con título en tiza a 20px; cierre en cancha media. El aviso (toast) es una banda verde de cancha con filete superior amarillo; si lleva acción («Deshacer», «Reintentar»), una barra de tiza sobre el filete marca el plazo y se detiene con el ratón encima o con el foco de teclado dentro. Un error no caduca: sin barra, con botón de cerrar, y se lee entero (sin recorte). Si hay una hoja abierta, el error va dentro de la hoja, arriba del cuerpo, con su botón; al cerrarla pasa al aviso de abajo si sigue en pie. En móvil el aviso con acción ocupa el ancho del contenido y se apoya en la barra inferior, sin hueco. Mientras corre el deshacer de una liquidación, la fila ya dice su neto («neto −1u») en vez de «cobro posible». En Telegram, la hoja de la unidad guarda con el botón nativo, como la de la apuesta. Borrar vive al final del cuerpo de la hoja de edición, lejos del botón de guardar (en Telegram, el botón nativo de abajo), no en las filas ni en el pie. La cabecera se compacta al bajar (sin saludo ni hora) y vuelve al llegar arriba. La carga es una barra amarilla sobre `--card2`.

### Patrones IA
Bloque principal en pizarra (tiza en oscuro, cancha en claro). Secciones como bandas llenas del color de su resultado (bien, mal, plan) o en cancha alta si son neutras. Cada observación lleva una etiqueta de palabra en mayúsculas: **Ojo**, **Bien** o **Idea**; nada de emojis.

### Capital
Listas de cifras dentro de la tarjeta (`.cap-rows`), con filete de 1px y la cifra a 18px 800 a la derecha; sin tarjetas anidadas. La cifra recomendada va primero y alineada a la izquierda; el veredicto lleva banda neutra con una marca cuadrada del color del resultado, una línea de resumen y el razonamiento plegado («Por qué»). Un plegable dentro de una tarjeta es un filete, no otra caja.

## Do's and Don'ts

### Do:
- **Do** usar el amarillo de transmisión (#E8C400 con #111111 encima) solo para lo elegido, la acción principal y lo que cambió.
- **Do** mantener la carcasa en verde de cancha (#0B2A1F) en los dos temas.
- **Do** separar cifras con costuras de 2px del color del suelo.
- **Do** abrir cada tarjeta con su rótulo de transmisión a sangre.
- **Do** escribir cifras, títulos, etiquetas y botones en Saira Condensed en mayúsculas, y el texto corrido en Saira.
- **Do** marcar el estado de una apuesta con la pestaña de letra G/P/J/N y su `aria-label`.
- **Do** bajar de tono los colores de resultado en claro (#11703A, #B42026, #8A5A00) para mantener AA, con el mismo significado.

### Don't:
- **Don't** redondear esquinas ni poner sombras, brillos, desenfoques o degradados de texto.
- **Don't** pintar una cifra, barra o serie de gráfica en amarillo.
- **Don't** usar verde, rojo o ámbar fuera de ganada, perdida y pendiente; tampoco en las rampas categóricas.
- **Don't** usar blanco puro en el tema claro; la superficie más clara es la tiza #F2F4EF.
- **Don't** usar emojis ni iconos decorativos; un icono solo nombra una acción o un destino.
- **Don't** anidar tarjetas ni encerrar cifras en cajas con borde.
- **Don't** quitar ninguna métrica sin decisión del dueño (INV-MINI-44), ni renombrar `--font-*` o `--card2`.
- **Don't** volver a Inter, al grafito ni al acento índigo del sistema anterior.
