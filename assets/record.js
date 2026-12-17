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
  function mesLabel(m) {
    if (!m) return "—";
    const [y, mo] = m.split("-");
    return `${MES_LBL[parseInt(mo, 10) - 1] || mo} ${y.slice(2)}`;
  }

  function veredictoBadge(v) {
    const map = {
      ventaja: ["win", "Ventaja con buena muestra"],
      sin_ventaja: ["loss", "Sin ventaja"],
      indeterminado: ["warn", "Indeterminado"],
      insuficiente: ["", "Muestra insuficiente"],
      sin_datos: ["", "Sin datos de cierre"],
    };
    const [cls, txt] = map[v] || ["", v || "—"];
    return `<span class="badge ${cls}">${txt}</span>`;
  }

  function renderSwitch() {
    return `<div class="canal-switch">${Object.entries(CANALES).map(([k, c]) =>
      `<button class="canal-chip${k === canalActual ? " active" : ""}" data-canal="${k}">${esc(c.label)}</button>`
    ).join("")}</div>`;
  }

  // Marcador de transmisión (INV-MINI-51): nombre en tiza y, con datos, el récord en amarillo.
  function renderHeader(d) {
    const score = d && (d.wins + d.losses) > 0 ? `<span class="bug-score" title="Ganadas–perdidas">${d.wins}–${d.losses}</span>` : "";
    return `<header class="top">
      <div class="bug"><h1 class="bug-name">Betting Stats</h1>${score}</div>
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
          <h2>CLV — Closing Line Value ${veredictoBadge(clv.veredicto)}</h2>
          <p class="note">Compara la cuota que se tomó con la de cierre, justo antes del partido. Se estabiliza con muchas menos apuestas que el ROI, porque mide el precio y no si la apuesta salió.</p>
          <div class="clv-row">
            <div class="clv-kpi"><div class="l">Con cierre</div><div class="v">${clv.n}</div></div>
            <div class="clv-kpi"><div class="l">CLV medio</div><div class="v ${signCls(clv.clv_medio_pct)}">${fmtp(clv.clv_medio_pct)}</div></div>
            <div class="clv-kpi"><div class="l">Bate al cierre</div><div class="v">${fmtpAbs(clv.beat_rate_pct)}</div></div>
          </div>
          <p class="note">«Bate al cierre»: parte de las apuestas en las que se tomó una cuota mejor que la de cierre.</p>
        </div>`
      : `<div class="card"><h2>CLV — Closing Line Value</h2><p class="note">Todavía no hay suficientes apuestas con cuota de cierre registrada para mostrar esta métrica.</p></div>`;

    const mensual = d.mensual || [];
    const mensualBlock = mensual.length
      ? `<div class="card"><h2>ROI por mes</h2><div class="chart-box"><canvas id="chMes" role="img" aria-label="ROI por mes"></canvas></div></div>`
      : "";

    const tgUrl = CANALES[canalActual].telegram;
    const ctaBlock = tgUrl
      ? `<a class="cta" href="${esc(tgUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>Unirme al canal de Telegram</a>`
      : "";

    // La cifra sola en la casilla; la palabra va en la etiqueta para que no se parta en 390px.
    const racha = d.racha ? String(d.racha) : "—";
    const rachaLbl = d.racha ? (d.tipo_racha === "win" ? (d.racha === 1 ? "Ganada" : "Ganadas seguidas") : (d.racha === 1 ? "Perdida" : "Perdidas seguidas")) : "Racha actual";
    const wilson = d.wilson_low_pct != null ? ` · IC 95 % del acierto: ${fmtpAbs(d.wilson_low_pct)} – ${fmtpAbs(d.wilson_high_pct)}` : "";

    if (resueltas === 0) {
      return `<div class="card"><h2>Aún sin resultados</h2><p class="note">Este canal aún no tiene apuestas resueltas. Vuelve en unos días.</p></div>${ctaBlock}`;
    }
    return `
      <section class="hero">
        <div class="hero-eyebrow">Rendimiento (ROI)</div>
        <div class="hero-amount ${signCls(d.roi_pct)}">${fmtp(d.roi_pct)}</div>
        <div class="hero-sub">${resueltas} apuestas resueltas${d.voids ? ` · ${d.voids} nulas` : ""}${wilson}</div>
        <div class="hero-metrics">
          <div class="hero-metric"><div class="hero-metric-v">${fmtpAbs(d.winrate_pct)}</div><div class="hero-metric-l">% de acierto</div></div>
          <div class="hero-metric"><div class="hero-metric-v">${d.wins}–${d.losses}</div><div class="hero-metric-l">Récord</div></div>
          <div class="hero-metric"><div class="hero-metric-v ${d.racha ? (d.tipo_racha === "win" ? "green" : "red") : ""}">${esc(racha)}</div><div class="hero-metric-l">${esc(rachaLbl)}</div></div>
        </div>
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

  function makeChartMensual(mensual) {
    const canvas = document.getElementById("chMes");
    if (!canvas || typeof Chart === "undefined") return;
    const labels = mensual.map(m => mesLabel(m.mes));
    const data = mensual.map(m => m.roi_pct);
    // Colores desde las variables del tema (claro u oscuro según el sistema), nunca fijos.
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const font = { family: "'Saira Condensed', 'Arial Narrow', sans-serif", size: 13, weight: "700" };
    new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: data.map(v => (v == null ? css("--text-3") : v >= 0 ? css("--win") : css("--loss"))),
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
            callbacks: { label: c => `ROI: ${fmtp(c.raw)}` },
          },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: css("--chart-tick"), font, maxRotation: 0, autoSkipPadding: 12 } },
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
