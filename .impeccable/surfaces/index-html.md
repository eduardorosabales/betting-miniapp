---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["record.html"]
---

# Surface brief: Betting Stats (Mini App + récord público)

Scope: index.html (todas las pestañas, modales, login web) y record.html, más assets/edge.css y los estilos en línea de app.js, edge.js, pico.js y record.js.
Mode: operate (record.html: operate con un pie de persuade sobrio; nunca promete ganancias).
Audience: el dueño del canal, en el teléfono dentro de Telegram, muchas veces de noche con partidos en curso; seguidores potenciales en record.html.
Job: «¿cómo voy y sigo con este canal?» en segundos; registrar y corregir apuestas.
Constraints: sin build (INV-MINI-01), CSP estricta sin manejadores en línea (INV-MINI-13/20), media query de escritorio al final del <style> (INV-MINI-12), ninguna métrica fuera (INV-MINI-44), sessionStorage (INV-MINI-04), WCAG 2.2 AA en claro y oscuro, campos a 16px, objetivos de 44px.
Decisiones del dueño (2026-12-16): rediseño completo, la fuente puede cambiar, alcance Mini App + récord; molestan las tarjetas iguales, la paleta y fuente genéricas, iconos y adornos de relleno, y los textos de plantilla.

## Direction contract

THESIS: Los números del canal se leen como el gráfico de transmisión de un partido de futbol en la tele mexicana: barras sólidas de color, mayúsculas condensadas y un marcador siempre visible. Rechaza el tablero fintech oscuro de tarjetas redondeadas grafito con acento índigo y Inter.

OWN-WORLD: Verde de cancha profundo (#0B2A1F, banda #123A2B) como carcasa en ambos temas; tiza (#F2F4EF) para el texto y para el fondo del tema claro; amarillo de transmisión (#E8C400, texto negro encima) solo para lo seleccionado, la acción principal y lo que cambió hoy; verde y rojo solo para ganada y perdida, ámbar para pendiente. Esquinas rectas, barras llenas en lugar de cajas con borde, separaciones de 2px del color de fondo. Saira Condensed (600–800) para cifras, títulos y etiquetas en mayúsculas; Saira (400–600) para el texto corrido. Iconos solo donde nombran una acción.

STORY: El dueño abre la app y ve primero el marcador (récord) y el neto total enorme; entiende en un vistazo si va arriba o abajo y qué cambió en 7 días; registra una apuesta con el botón amarillo; baja al Historial para corregir una fila; en Análisis decide con CLV y capital si sigue al canal. El seguidor potencial ve en el récord el ROI y el CLV sin exageraciones.

FIRST VIEWPORT: Arriba, el marcador inclinado (nombre en tiza · récord en amarillo · canal en verde). Debajo, el selector General / 7 días como pestañas en mayúsculas con subrayado amarillo. El neto total ocupa el ancho en cifras condensadas de ~100px, con el equivalente en dinero y el cambio de 7 días en una pastilla de su color de resultado. Franja de tres cifras (ROI, % acierto, récord y nulas) en una banda llena. Nueva apuesta (amarillo) y Compartir lado a lado. Barra inferior verde oscuro con la pestaña activa en amarillo.

FORM: Marcador de tele, candidato 1 de mi lista ordenada (IMPECCABLE’S PICK elegida por el dueño sobre la dirección asignada), seed:9bf8b7a52c727f3d.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature move: el marcador inclinado (barra en skew con el récord en amarillo) arriba de cada pantalla y en el récord público, y las cabeceras de sección como «rótulos de transmisión»: barras llenas en mayúsculas condensadas, no títulos sueltos sobre tarjetas.

Open decisions: ninguna.
