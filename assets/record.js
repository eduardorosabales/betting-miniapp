/* record.js — página PÚBLICA de track record (marketing, sin auth). INV-XCUT-18/INV-BIZ-37.
 *
 * Independiente de app.js/edge.js a propósito: esta página no vive dentro de Telegram
 * (no hay `tg`/initData) y no requiere login — es la superficie que se comparte fuera
 * del bot. Consume /api/public/summary, que expone SOLO tasas/%/conteos (nunca montos
 * absolutos ni detalle de apuestas — ver edge_analytics.resumen_publico en el bot).
 *
 * `CANALES` está DUPLICADO a propósito desde assets/app.js (mismo patrón que INV-XCUT-02):
 * si se añade/cambia un canal ahí, replicar aquí. Solo se necesitan las URLs (sin `bot`,
 * esta página no tiene login).
 */
(function () {
  "use strict";

  // `telegram: null` = ese canal no tiene destino público propio todavía (confirmado por
  // el usuario, 2026-09-21) → el CTA se OMITE para esa pestaña en vez de un enlace roto.
  const CANALES = {
    "1": { apiUrl: "https://betting-stats-bot-production.up.railway.app", label: "Canal 1", telegram: "https://t.me/tubettingstatsbot" },
    "2": { apiUrl: "https://web-production-aa47e.up.railway.app", label: "Canal 2", telegram: null },
    "3": { apiUrl: "https://betting-stats-bot-canal3-production.up.railway.app", label: "Canal 3", telegram: null },
  };

  const params = new URLSearchParams(location.search);
  let canalActual = params.has("c") && CANALES[params.get("c")] ? params.get("c") : "1";
  // Un ?c= que no existe cae al canal 1: se avisa una vez en vez de cambiarlo en silencio.
  let avisoCanal = params.has("c") && !CANALES[params.get("c")] ? `<p class="sample-note canal-aviso"><span>Ese canal no existe. Te mostramos el ${CANALES["1"].label}.</span></p>` : "";

  const app = document.getElementById("app");
  const esc = s => s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const fmtp = n => n == null ? "—" : `${n >= 0 ? "+" : "−"}${Math.abs(Number(n)).toFixed(1)}%`;
  const fmtpAbs = n => n == null ? "—" : `${Number(n).toFixed(1)}%`;
  const signCls = n => n == null ? "" : (n >= 0 ? "green" : "red");

  const MES_LBL = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const MES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  // INV-MINI-58: en el texto, «junio de 2026»; «Jun 26» se leía como un día.
  function mesLabel(m) {
    if (!m) return "—";
    const [y, mo] = m.split("-");
    return `${MES_LARGO[parseInt(mo, 10) - 1] || mo} de ${y}`;
  }
  // En el eje: el mes corto y el año debajo solo en el primero y en cada enero.
  function mesEje(m, i) {
    const [y, mo] = m.split("-");
    const corto = MES_LBL[parseInt(mo, 10) - 1] || mo;
    return i === 0 || mo === "01" ? [corto, y] : corto;
  }

  // INV-MINI-60: el sello del CLV dice sobre cuántas apuestas se apoya y, si cubre menos de la
  // mitad de las resueltas, queda neutro aunque el bot diga «ventaja».
  function veredictoBadge(v, n, total) {
    const parcial = total > 0 && n < total / 2;
    const map0 = veredictoBadge0(v);
    const cls = parcial ? "" : map0[0];
    // INV-MINI-62: con cobertura parcial, el signo y el aviso de muestra; cuántas se midieron ya lo dice la casilla.
    const corto = { ventaja: "Positivo", sin_ventaja: "Negativo" }[v] || map0[1];
    const txt = parcial
      ? `${corto} · muestra pequeña`
      : `${map0[1]}${n ? ` · ${n} ${n === 1 ? "apuesta" : "apuestas"}` : ""}`;
    return `<span class="badge ${cls}">${txt}</span>`;
  }
  function veredictoBadge0(v) {
    const map = {
      ventaja: ["win", "Ventaja con buena muestra"],
      sin_ventaja: ["loss", "Sin ventaja"],
      indeterminado: ["warn", "Indeterminado"],
      insuficiente: ["", "Muestra insuficiente"],
      sin_datos: ["", "Sin datos de cierre"],
    };
    return map[v] || ["", v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—"];
  }

  function renderSwitch() {
    return `<div class="canal-switch">${Object.entries(CANALES).map(([k, c]) =>
      `<button class="canal-chip${k === canalActual ? " active" : ""}" data-canal="${k}">${esc(c.label)}</button>`
    ).join("")}</div>`;
  }

  // Marcador de transmisión (INV-MINI-51): nombre en tiza y, con datos, el récord en amarillo.
  function renderHeader(d) {
    // INV-MINI-60: el marcador lleva su rótulo visible; un visitante no sabe qué es «115–89».
    const score = d && (d.wins + d.losses) > 0 ? `<span class="bug-score" role="img" aria-label="${d.wins} ganadas y ${d.losses} perdidas"><small class="bug-score-l" aria-hidden="true">G–P</small><span aria-hidden="true">${d.wins}–${d.losses}</span></span>` : "";
    return `<header class="top">
      <div class="bug"><h1 class="bug-name">Betting Stats</h1>${score}<span class="bug-canal">${esc(CANALES[canalActual].label)}</span></div>
      <p class="tagline">Resultados que liquida el bot. Además del ROI va el CLV, que mide si se tomó mejor cuota que la de cierre: eso no depende de la suerte de un partido.</p>
      ${renderSwitch()}
    </header>`;
  }

  function renderContent(d) {
    const resueltas = d.wins + d.losses;
    const avisoMuestra = !d.muestra_suficiente
      ? `<div class="sample-note"><span><b>Muestra todavía chica</b> (${resueltas} resueltas): estos números pueden moverse bastante con las próximas semanas.</span></div>`
      : "";
    const clv = d.clv || {};
    const clvBlock = clv.n
      ? `<div class="card">
          <h2>Valor frente al cierre (CLV) ${veredictoBadge(clv.veredicto, clv.n, resueltas)}</h2>
          <p class="note">Compara la cuota que se tomó con la de cierre, justo antes del partido. Se estabiliza con muchas menos apuestas que el ROI, porque mide el precio y no si la apuesta salió. «Bate al cierre» es la parte de las apuestas en las que se tomó una cuota mejor que la de cierre.</p>
          <div class="clv-row">
            <div class="clv-kpi"><div class="v">${clv.n}</div><div class="l">de ${resueltas} con cuota de cierre</div></div>
            <div class="clv-kpi"><div class="v ${signCls(clv.clv_medio_pct)}">${fmtp(clv.clv_medio_pct)}</div><div class="l">Valor medio</div></div>
            <div class="clv-kpi"><div class="v">${fmtpAbs(clv.beat_rate_pct)}</div><div class="l">Bate al cierre</div></div>
          </div>
        </div>`
      : `<div class="card"><h2>Valor frente al cierre (CLV)</h2><p class="note">Todavía no hay suficientes apuestas con cuota de cierre registrada para mostrar esta métrica.</p></div>`;

    const mensual = d.mensual || [];
    // INV-MINI-57: cada mes con su muestra; los meses con pocas apuestas no pesan igual a la vista.
    const ariaMeses = `ROI por mes: ${mensual.map(m => `${mesLabel(m.mes)}: ${fmtp(m.roi_pct)} con ${m.n || 0} ${m.n === 1 ? "apuesta" : "apuestas"}`).join("; ")}`;
    const mensualBlock = mensual.length
      ? `<div class="card"><h2>ROI por mes${d.meses_total > mensual.length ? ` <span class="h2-sub">últimos ${mensual.length} de ${d.meses_total}</span>` : ""}</h2><div class="chart-box"><canvas id="chMes" role="img" aria-label="${esc(ariaMeses)}"></canvas></div>
          ${mensual.some(m => (m.n || 0) < MES_MIN) ? `<p class="note chart-note">Las barras de relleno tenue y con borde son meses con menos de ${MES_MIN} apuestas: su ROI cambia mucho con un solo resultado.</p>` : ""}</div>`
      : "";

    const tgUrl = CANALES[canalActual].telegram;
    // INV-MINI-59: sin enlace público, la página lo dice en vez de acabar en nada.
    const ctaBlock = tgUrl
      ? `<a class="cta" href="${esc(tgUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>Abrir el bot en Telegram</a>`
      : `<p class="note cta-none">Este canal todavía no tiene un enlace público para unirse.</p>`;

    // INV-MINI-57 (decisión del dueño, «más honesta»): en público no va la racha actual, que
    // cambia con un partido; va cuántos meses terminaron en positivo. Y el ROI dice su periodo.
    // INV-MINI-59 (INV-BIZ-62 del bot): los meses en positivo se cuentan sobre todo el historial;
    // con un bot anterior, sobre la ventana de la gráfica y diciéndolo.
    const conMes = mensual.filter(m => m.roi_pct != null);
    const mesesTodos = d.meses_total != null;
    const mesesN = mesesTodos ? d.meses_total : conMes.length;
    const mesesPos = mesesTodos ? (d.meses_positivos || 0) : conMes.filter(m => m.roi_pct > 0).length;
    // INV-MINI-58: el periodo se dice siempre (el bot manda el primer mes con resueltas).
    // INV-MINI-62: «desde» solo con el dato del bot; deducirlo de la gráfica daba un periodo falso.
    const primerMes = d.desde_mes || null;
    const desde = primerMes ? ` desde ${mesLabel(primerMes)}` : "";
    // El intervalo de confianza en palabras: qué acierto «de verdad» es compatible con la muestra.
    // INV-MINI-61: un solo aviso (antes, dos frases que empezaban igual).
    const rangoAc = d.wilson_low_pct != null
      ? `el acierto de fondo está casi seguro (95%) entre el ${fmtpAbs(d.wilson_low_pct)} y el ${fmtpAbs(d.wilson_high_pct)}` : "";
    const roiMueve = resueltas < 1000 ? "el ROI cambia mucho con cada resultado (el CLV de abajo se estabiliza antes)" : "";
    const wilson = rangoAc || roiMueve
      ? `<p class="note hero-ic">Con ${resueltas} apuestas ${[rangoAc, roiMueve].filter(Boolean).join(", y ")}.</p>`
      : "";
    // Riesgo (INV-BIZ-60 del bot): en unidades y conteos, nunca dinero. Sustituye a la casilla
    // «Récord», que repetía el marcador de la cabecera.
    const hayRiesgo = d.peor_racha != null && d.peor_caida_u != null;
    const celdaRiesgo = hayRiesgo
      ? `<div class="hero-metric"><div class="hero-metric-v">${d.peor_racha}</div><div class="hero-metric-l">Peor racha (${d.peor_racha === 1 ? "derrota" : "derrotas seguidas"})</div></div>
          <div class="hero-metric"><div class="hero-metric-v">${d.peor_caida_u > 0 ? "−" : ""}${Number(d.peor_caida_u).toFixed(1)}u</div><div class="hero-metric-l">Peor caída (a 1u por pick)</div></div>`
      : "";

    if (resueltas === 0) {
      return `<div class="card"><h2>Aún sin resultados</h2><p class="note">Este canal aún no tiene apuestas resueltas. Vuelve en unos días.</p></div>${ctaBlock}`;
    }
    return `
      <section class="hero">
        <div class="hero-eyebrow">Rendimiento (ROI) · todo el historial</div>
        <div class="hero-amount ${signCls(d.roi_pct)}">${fmtp(d.roi_pct)}</div>
        <div class="hero-sub">Sobre ${resueltas} apuestas resueltas${desde}${d.voids ? ` (sin contar ${d.voids} ${d.voids === 1 ? "nula" : "nulas"})` : ""}</div>
        <div class="hero-metrics${hayRiesgo ? " hero-metrics-4" : " hero-metrics-2"}">
          <div class="hero-metric"><div class="hero-metric-v">${fmtpAbs(d.winrate_pct)}</div><div class="hero-metric-l">% de acierto</div></div>
          <div class="hero-metric"><div class="hero-metric-v">${mesesN ? `${mesesPos} de ${mesesN}` : "—"}</div><div class="hero-metric-l">Meses en positivo${mesesN && !mesesTodos ? ` (últimos ${mesesN})` : ""}</div></div>
          ${hayRiesgo ? celdaRiesgo : ""}
        </div>
        ${wilson}
      </section>
      ${avisoMuestra}
      ${clvBlock}
      ${mensualBlock}
      ${ctaBlock}
      <footer>
        Resultados liquidados por el bot; las correcciones manuales quedan registradas.<br>
        Actualizado: ${d.actualizado ? new Date(d.actualizado).toLocaleString("es-MX", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
      </footer>`;
  }

  const MES_MIN = 20;
  let chartMes = null, mensualActual = null;
  // INV-MINI-57: el tema sigue al sistema; si cambia con la página abierta, la gráfica se rehace
  // con los colores nuevos (Chart.js guarda los colores al crearla).
  const _mqClaro = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  _mqClaro?.addEventListener?.("change", () => { if (mensualActual) makeChartMensual(mensualActual); });
  const _hexA = (hex, a) => {
    const h = String(hex).replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(h)) return hex;
    return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${a})`;
  };
  function makeChartMensual(mensual) {
    const canvas = document.getElementById("chMes");
    if (!canvas || typeof Chart === "undefined") return;
    mensualActual = mensual;
    if (chartMes) { chartMes.destroy(); chartMes = null; }
    const labels = mensual.map((m, i) => mesEje(m.mes, i));
    const data = mensual.map(m => m.roi_pct);
    // Colores desde las variables del tema (claro u oscuro según el sistema), nunca fijos.
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const font = { family: "'Saira Condensed', 'Arial Narrow', sans-serif", size: 13, weight: "700" };
    const color = m => m.roi_pct == null ? css("--text-3") : m.roi_pct >= 0 ? css("--win") : css("--loss");
    chartMes = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: mensual.map(m => (m.n || 0) < MES_MIN ? _hexA(color(m), 0.35) : color(m)),
          borderColor: mensual.map(color),
          borderWidth: mensual.map(m => (m.n || 0) < MES_MIN ? 2 : 0),
          borderRadius: 0,
          borderSkipped: false,
          maxBarThickness: 36,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: css("--card2"), titleColor: css("--text-2"), bodyColor: css("--text"),
            borderColor: css("--border"), borderWidth: 1, padding: 12, cornerRadius: 0, displayColors: false,
            callbacks: {
              title: items => mesLabel(mensual[items[0].dataIndex].mes),
              label: c => { const n = mensual[c.dataIndex].n || 0; return `ROI: ${fmtp(c.raw)} · ${n} ${n === 1 ? "apuesta" : "apuestas"}`; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: css("--chart-tick"), font, maxRotation: 0, autoSkip: false } },
          y: { grid: { color: css("--chart-grid") }, border: { display: false }, ticks: { color: css("--chart-tick"), font, callback: v => `${v}%` } },
        },
      },
    });
  }

  async function cargar() {
    app.innerHTML = renderHeader() + `<div class="body loader">Cargando historial…</div>`;
    document.querySelectorAll("[data-canal]").forEach(b => b.addEventListener("click", onCanalClick));
    const url = CANALES[canalActual].apiUrl;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const resp = await fetch(`${url}/api/public/summary`, { signal: ctrl.signal });
      clearTimeout(t);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const d = await resp.json();
      app.innerHTML = renderHeader(d) + avisoCanal + `<div class="body">${renderContent(d)}</div>`;
      avisoCanal = "";
      document.querySelectorAll("[data-canal]").forEach(b => b.addEventListener("click", onCanalClick));
      if (d.mensual && d.mensual.length) makeChartMensual(d.mensual);
    } catch (e) {
      const msg = e.name === "AbortError"
        ? "El servidor tardó demasiado. Revisa tu conexión y reintenta."
        : /^HTTP/.test(e.message) ? "Este canal no está disponible ahora. Prueba de nuevo en unos minutos."
        : "No hay conexión con el servidor. Revisa tu red y reintenta.";
      app.innerHTML = renderHeader() + `<div class="body error-box">
        <p>No se pudo cargar el historial de este canal.</p>
        <small>${esc(msg)}</small><br>
        <button id="retryBtn">Reintentar</button>
      </div>`;
      document.querySelectorAll("[data-canal]").forEach(b => b.addEventListener("click", onCanalClick));
      document.getElementById("retryBtn")?.addEventListener("click", cargar);
    }
  }

  function onCanalClick(e) {
    canalActual = e.currentTarget.dataset.canal;
    const url = new URL(location.href);
    url.searchParams.set("c", canalActual);
    history.replaceState(null, "", url);
    cargar();
  }

  cargar();
})();
