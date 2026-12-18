/* edge.js — "Ventaja real": salud de datos, CLV (closing line value), precio (line
   shopping) y política pre-apuesta (INV-BIZ-32..36, INV-XCUT-16/17).

   Carga DESPUÉS de app.js como <script> clásico (sin build step, INV-MINI-01): ambos
   comparten el scope léxico de top-level de la página, así que este archivo reutiliza
   directamente las const/let/function de app.js (esc, fmt*, apiHeaders, API_URL, DATA,
   CANALES, ADVANCED, SECTION_LABELS, _RENDER_FNS, _ALWAYS_RERENDER, showTab, haptic,
   safeJson, fetchRetry503, _isAuthed) sin necesidad de imports.

   Eventos propios por delegación con atributos `data-ed-*` — SEPARADOS de los `data-action`
   de app.js — para no tocar su listener de click (INV-MINI-13: delegación, cero inline).

   Presentación pura: toda la lógica de negocio (CLV, de-vig, Kelly, política) vive en el
   bot (edge_analytics.py) — este archivo solo pinta lo que la API ya calculó (INV-MINI-02). */
(function () {
  "use strict";

  // ── Registro de las dos sub-vistas nuevas dentro de "Más análisis" ──────────
  if (!ADVANCED.includes("clv")) ADVANCED.push("clv");
  if (!ADVANCED.includes("politica")) ADVANCED.push("politica");
  SECTION_LABELS.clv = "Ventaja real";
  SECTION_LABELS.politica = "Política";
  _RENDER_FNS.clv = () => renderClv();
  _RENDER_FNS.politica = () => renderPolitica();
  _ALWAYS_RERENDER.add("clv");
  _ALWAYS_RERENDER.add("politica");

  const fmtPct1 = n => n == null ? "—" : `${(n * 100).toFixed(1)}%`;
  const fmtPctS = n => n == null ? "—" : `${n >= 0 ? "+" : ""}${(n * 100).toFixed(1)}%`;

  // ── Estado en memoria (solo de sesión — se pierde al recargar, igual que _bt) ──
  let _clvDetalle = null;      // respuesta de GET /api/clv (segmentos + comparador base)
  let _clvCargando = false;
  let _clvError = null;
  let _cmpCanales = null;      // resultado del comparador multi-canal
  let _cmpCargando = false;
  let _reglas = null;          // respuesta de GET /api/policy
  let _reglasError = null;
  let _nuevaReglaAbierta = false;
  // «toggle» no burbujea: se escucha en captura para recordar si el usuario abrió «Nueva regla».
  document.addEventListener("toggle", e => { if (e.target.id === "edNuevaRegla") _nuevaReglaAbierta = e.target.open; }, true);
  let _nuevaRegla = { nombre: "", accion: "saltar", deportes: new Set(), tipos: new Set(),
                      cuota_min: "", cuota_max: "" };
  let _evalPick = { deporte: "", liga: "", tipo_apuesta: "", cuota: "", fecha_partido: "", hora_partido: "" };
  let _evalResultado = null, _evalError = null, _evalCargando = false;

  async function _apiGet(path) {
    const resp = await fetchRetry503(`${API_URL}${path}`, { headers: apiHeaders() });
    return safeJson(resp);
  }
  async function _apiPost(path, body, method) {
    const resp = await fetch(`${API_URL}${path}`, {
      method: method || "POST", headers: apiHeaders(), body: JSON.stringify(body || {}),
    });
    return safeJson(resp);
  }
  async function _apiDelete(path) {
    const resp = await fetch(`${API_URL}${path}`, { method: "DELETE", headers: apiHeaders() });
    return safeJson(resp);
  }

  // ── Salud de datos (INV-BIZ-32) — ya viene en /api/stats, sin fetch extra ──────
  function _renderSalud() {
    const s = DATA?.salud;
    if (!s) return "";
    const alertas = (s.alertas || []).map(a =>
      `<div class="ed-alert ${["alto","medio","bajo"].includes(a.nivel) ? a.nivel : ""}">${esc(a.mensaje)}</div>`).join("");
    const rancias = (s.rancias || []).slice(0, 8).map(r =>
      `<div class="ed-rancia">
         #${esc(r.row_id)} ${esc(r.partido)} — ${esc(r.fecha_partido)} <span style="color:var(--loss)">(${r.dias} d)</span>
       </div>`).join("");
    return `<div class="ed-card">
      <h3>Salud de los datos</h3>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">Resueltas</div><div class="v">${fmtPct1(s.pct_resueltas)}</div><div class="s">${s.resueltas}/${s.total}</div></div>
        <div class="ed-kpi"><div class="l">Monto asumido</div><div class="v">${fmtPct1(s.pct_stake_asumido)}</div><div class="s">${_pl(s.n_stake_asumido, "apuesta", "apuestas")}</div></div>
        <div class="ed-kpi"><div class="l">Sin clasificar</div><div class="v">${fmtPct1(s.pct_sin_clasificar)}</div><div class="s">${s.n_sin_clasificar} en «Otro»</div></div>
        <div class="ed-kpi"><div class="l">Con cierre (CLV)</div><div class="v">${fmtPct1(s.pct_con_cierre)}</div><div class="s">${s.n_con_cierre}/${s.n_elegibles_cierre || 0} prepartido${s.n_en_vivo ? ` · ${s.n_en_vivo} en vivo (no aplica)` : ""}</div></div>
      </div>
      ${alertas || `<div class="ed-ok">Sin alertas de calidad de datos.</div>`}
      ${rancias ? `<details class="ed-fold"><summary>Pendientes muy atrasadas (${s.pendientes_rancias})</summary>${rancias}</details>` : ""}
    </div>`;
  }

  // ── ROI con stake real vs. con stakes asumidos ────────────────────────────────
  function _renderRoiReal() {
    const r = DATA?.roi_stake_real;
    if (!r || !r.n_excluidas) return "";
    const t = r.todas, s = r.solo_stake_real;
    const delta = r.delta_roi_pp;
    return `<div class="ed-card">
      <h3>ROI con el monto real</h3>
      <p class="ed-note">${r.n_excluidas} apuesta(s) usan un monto asumido (no el real apostado). Comparación con y sin ellas:</p>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">ROI (todas)</div><div class="v" style="color:${t.roi >= 0 ? "var(--win)" : "var(--loss)"}">${fmtp(t.roi)}</div><div class="s">n=${t.n}</div></div>
        <div class="ed-kpi"><div class="l">ROI (monto real)</div><div class="v" style="color:${s.roi >= 0 ? "var(--win)" : "var(--loss)"}">${fmtp(s.roi)}</div><div class="s">n=${s.n}</div></div>
        <div class="ed-kpi"><div class="l">Diferencia</div><div class="v" style="color:${Math.abs(delta || 0) > 3 ? "var(--pend)" : "inherit"}">${delta == null ? "—" : `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}pp`}</div></div>
      </div>
      ${Math.abs(delta || 0) > 3 ? `<p class="ed-note">La diferencia es grande: los montos asumidos están distorsionando tu ROI oficial.</p>` : ""}
    </div>`;
  }

  // ── CLV global + precio + valor del sistema (ya en /api/stats) ────────────────
  function _badgeVeredicto(v) {
    const map = { ventaja: ["win", "Ventaja"], sin_ventaja: ["loss", "Sin ventaja"],
                  indeterminado: ["warn", "Indeterminado"], insuficiente: ["", "Muestra insuficiente"],
                  sin_datos: ["", "Sin datos"] };
    const [cls, txt] = map[v] || ["", v || "—"];
    return `<span class="ed-badge ${cls}">${txt}</span>`;
  }

  function _renderClvGlobal() {
    const c = DATA?.clv;
    if (!c) return "";
    return `<div class="ed-card">
      <h3>CLV — Closing Line Value ${_badgeVeredicto(c.veredicto)}</h3>
      <p class="ed-note">Compara la cuota que tomaste contra la cuota de <b>cierre</b> (justo antes del inicio). Es la métrica que dice si tienes ventaja real <b>mucho antes</b> de que el resultado (ganar/perder) tenga suficiente muestra — con 150 apuestas ya converge, el ROI necesita miles.</p>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">Apuestas con cierre</div><div class="v">${c.n}</div><div class="s">${fmtPct1(c.cobertura)} del historial prepartido</div></div>
        <div class="ed-kpi"><div class="l">CLV medio</div><div class="v" style="color:${(c.clv_medio || 0) >= 0 ? "var(--win)" : "var(--loss)"}">${fmtPctS(c.clv_medio)}</div></div>
        <div class="ed-kpi"><div class="l">Bate al cierre</div><div class="v">${fmtPct1(c.beat_rate)}</div><div class="s">${c.beats}/${c.n} por encima del cierre</div></div>
        <div class="ed-kpi"><div class="l">Rango probable</div><div class="v" style="font-size:13px">${fmtPct1(c.wilson_low)} – ${fmtPct1(c.wilson_high)}</div><div class="s">dónde está tu «bate al cierre» real, con un 95 % de confianza (IC 95 %)</div></div>
      </div>
      ${DATA?.valor_ref?.nombre_ref ? `<p class="ed-note">Cierre de referencia: <b>${esc(DATA.valor_ref.nombre_ref)}</b> sin su margen (si no cotiza el partido, el consenso de las demás casas).</p>` : ""}
      ${c.n_en_vivo ? `<p class="ed-note">${c.n_en_vivo === 1 ? "1 apuesta <b>en vivo</b> (publicada" : `${c.n_en_vivo} apuestas <b>en vivo</b> (publicadas`} después del inicio) no ${c.n_en_vivo === 1 ? "entra" : "entran"} al CLV: la cuota en juego se mueve con el marcador y no es comparable con el cierre prepartido.</p>` : ""}
      ${c.n < (c.min_muestra || 30) ? `<p class="ed-note">Menos de ${c.min_muestra || 30} apuestas con cierre: el veredicto todavía no es fiable.</p>` : ""}
      ${c.cobertura < 0.5 ? `<p class="ed-note">Solo ${fmtPct1(c.cobertura)} de tus apuestas prepartido tienen cuota de cierre — activa la captura automática o cárgala a mano para que el CLV represente todo tu historial.</p><button class="link-btn ed-ir" data-action="ver-sin-cierre">Ver las resueltas sin cuota de cierre</button>` : ""}
    </div>`;
  }

  function _renderPrecio() {
    const p = DATA?.precio;
    if (!p || !p.n_con_mejor) return `<div class="ed-card ed-compact"><h3>Comparar casas</h3><p class="ed-note ed-vacio">Aún sin datos: aparece cuando tus apuestas tengan la mejor cuota que viste en otra casa. Se apunta al registrar o editar cada apuesta, en «Ventaja real (opcional)» → «Cuota mejor vista».</p><button class="link-btn ed-ir" data-section="apuestas">Ir al Historial para añadirla</button></div>`;
    const casas = (p.por_casa || []).slice(0, 8).map(c => `<tr>
      <td>${esc(c.casa)}</td><td class="n">${c.n}</td>
      <td class="n" style="color:${(c.roi ?? 0) >= 0 ? "var(--win)" : "var(--loss)"}">${c.roi == null ? "—" : fmtp(c.roi)}</td>
    </tr>`).join("");
    const mejorEn = (p.mejor_precio_en || []).slice(0, 5)
      .map(x => `${esc(x.casa)} (${x.veces})`).join(" · ");
    return `<div class="ed-card">
      <h3>Precio — dinero dejado en la mesa</h3>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">Valor esperado cedido</div><div class="v" style="color:var(--loss)">${fmtC(p.perdido_esperado)}</div></div>
        <div class="ed-kpi"><div class="l">Realizado (en ganadas)</div><div class="v" style="color:var(--loss)">${fmtC(p.perdido_realizado)}</div></div>
        <div class="ed-kpi"><div class="l">Captura media</div><div class="v">${fmtPct1(p.captura_media)}</div><div class="s">de la mejor cuota</div></div>
      </div>
      ${mejorEn ? `<p class="ed-note">La mejor cuota apareció más veces en: <b>${mejorEn}</b>.</p>` : ""}
      ${casas ? `<table class="ed-table"><thead><tr><th>Casa</th><th class="n">n</th><th class="n">ROI</th></tr></thead><tbody>${casas}</tbody></table>` : ""}
    </div>`;
  }

  // ── Valor al apostar frente a la casa de referencia (1xBet) — INV-XCUT-20 ─────
  const _colorS = n => (n || 0) >= 0 ? "var(--win)" : "var(--loss)";

  function _renderValorRef() {
    const v = DATA?.valor_ref;
    if (!v) return "";
    const nom = esc(v.nombre_ref || "1xBet");
    if (!v.n) {
      return `<div class="ed-card"><h3>Valor al apostar vs ${nom}</h3>
        <p class="ed-note">Todavía no hay picks con el precio de ${nom} consultado al registrarlos. Se llena solo con la consulta de precio al ingerir (deportes activados en el bot); cada pick nuevo compara la cuota del ticket con la línea justa (sin margen) de ${nom}, con lo que pagan las demás casas y con el cierre.</p>
        ${v.n_otra_fuente ? `<p class="ed-note">${v.n_otra_fuente} pick(s) se consultaron cuando ${nom} no cotizaba (se usó el consenso de otras casas) y no entran aquí.</p>` : ""}
      </div>`;
    }
    const mov = v.movimiento || {};
    const grupos = (v.por_ev || []).map(g => `<tr>
      <td>${g.grupo === "ev_pos" ? "EV &gt; 0" : "EV ≤ 0"}</td><td class="n">${g.n}</td>
      <td class="n">${g.n_resueltas}</td>
      <td class="n" style="color:${_colorS(g.unidades)}">${g.unidades >= 0 ? "+" : ""}${g.unidades.toFixed(2)}u</td>
      <td class="n" style="color:${_colorS(g.yield)}">${fmtPctS(g.yield)}</td>
      <td class="n" style="color:${_colorS(g.clv_medio)}">${g.n_clv ? fmtPctS(g.clv_medio) : "—"}</td>
    </tr>`).join("");
    const supera = (v.casas_que_superan || []).slice(0, 6).map(c => `<tr>
      <td>${esc(c.casa)}</td><td class="n">${c.veces}</td><td class="n" style="color:var(--win)">${fmtPctS(c.ventaja_media)}</td>
    </tr>`).join("");
    return `<div class="ed-card">
      <h3>Valor al apostar vs ${nom}</h3>
      <p class="ed-note">Al registrar cada pick se consulta ${nom}: <b>EV</b> = cuota del ticket ÷ cuota justa de ${nom} (sin su margen) − 1. Positivo = el ticket paga más de lo que ${nom} cree que vale el pick.</p>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">Picks medidos</div><div class="v">${v.n}</div>${v.n_manual ? `<div class="s">${v.n_manual} cargados a mano ✍️</div>` : ""}${v.n_otra_fuente ? `<div class="s">+${v.n_otra_fuente} sin ${nom} (consenso)</div>` : ""}</div>
        <div class="ed-kpi"><div class="l">EV medio</div><div class="v" style="color:${_colorS(v.ev_medio)}">${fmtPctS(v.ev_medio)}</div><div class="s">mediana ${fmtPctS(v.ev_mediano)}</div></div>
        <div class="ed-kpi"><div class="l">Picks con EV &gt; 0</div><div class="v">${fmtPct1(v.pct_ev_pos)}</div></div>
        <div class="ed-kpi"><div class="l">${nom} vs ticket</div><div class="v" style="color:${_colorS(v.ref_vs_ticket_medio)}">${fmtPctS(v.ref_vs_ticket_medio)}</div><div class="s">cuota de ${nom} al registrar</div></div>
      </div>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">${nom} tuvo el mejor precio</div><div class="v">${fmtPct1(v.pct_ref_es_mejor)}</div><div class="s">${v.n_con_mejor} con comparación</div></div>
        <div class="ed-kpi"><div class="l">La mejor casa pagaba</div><div class="v">${fmtPctS(v.mejor_vs_ref_medio)}</div><div class="s">sobre ${nom} (media)</div></div>
        <div class="ed-kpi"><div class="l">Movimiento hasta el cierre</div><div class="v" style="color:${_colorS(mov.medio)}">${mov.n ? fmtPctS(mov.medio) : "—"}</div><div class="s">${mov.n ? `${fmtPct1(mov.pct_a_favor)} a favor del pick · n=${mov.n}` : `sin cierres de ${nom} aún`}</div></div>
      </div>
      <p class="ed-note"><b>Movimiento</b>: cuánto se acortó la línea justa de ${nom} entre el registro y el cierre. Positivo = el mercado se movió hacia tu pick después de publicarlo (señal de dinero informado a favor).</p>
      <table class="ed-table"><thead><tr><th>¿Sirve el EV?</th><th class="n">n</th><th class="n">Res.</th><th class="n">Unid.</th><th class="n">ROI</th><th class="n">CLV</th></tr></thead><tbody>${grupos}</tbody></table>
      ${supera ? `<details class="ed-fold"><summary>Casas que pagaron más que ${nom}</summary>
        <table class="ed-table"><thead><tr><th>Casa</th><th class="n">Veces</th><th class="n">Ventaja media</th></tr></thead><tbody>${supera}</tbody></table></details>` : ""}
      ${!v.muestra_suficiente ? `<p class="ed-note">Muestra chica (n=${v.n}): úsalo como orientación, no como veredicto.</p>` : ""}
    </div>`;
  }

  function _renderSistema() {
    const s = DATA?.sistema;
    if (!s || !s.n) return "";
    const filas = (s.grupos || []).map(g => `<tr>
      <td>${esc(g.decision)}</td><td class="n">${g.n}</td><td class="n">${fmtPct1(g.wins / g.n)}</td>
      <td class="n" style="color:${g.unidades >= 0 ? "var(--win)" : "var(--loss)"}">${g.unidades >= 0 ? "+" : ""}${g.unidades.toFixed(2)}u</td>
    </tr>`).join("");
    return `<div class="ed-card">
      <h3>Valor de obedecer al sistema</h3>
      <p class="ed-note">Sobre las apuestas resueltas donde el sistema ya opinó (modo <b>${esc(DATA?.config?.modo || "advise")}</b>). Unidades: cada apuesta cuenta como 1u a su cuota, para comparar sin importar cuánto se apostó cada día.</p>
      <div class="ed-row">
        <div class="ed-kpi"><div class="l">Si obedecías siempre</div><div class="v" style="color:${s.unidades_si_obedece >= 0 ? "var(--win)" : "var(--loss)"}">${s.unidades_si_obedece >= 0 ? "+" : ""}${s.unidades_si_obedece.toFixed(2)}u</div></div>
        <div class="ed-kpi"><div class="l">Sin filtrar nada</div><div class="v">${s.unidades_todas >= 0 ? "+" : ""}${s.unidades_todas.toFixed(2)}u</div></div>
        <div class="ed-kpi"><div class="l">Valor de la política</div><div class="v" style="color:${s.valor_politica >= 0 ? "var(--win)" : "var(--loss)"}">${s.valor_politica >= 0 ? "+" : ""}${s.valor_politica.toFixed(2)}u</div></div>
      </div>
      ${!s.muestra_suficiente ? `<p class="ed-note">Muestra chica (n=${s.n}): esta comparación todavía es ruido.</p>` : ""}
      <table class="ed-table"><thead><tr><th>Decisión</th><th class="n">n</th><th class="n">WR</th><th class="n">Unidades</th></tr></thead><tbody>${filas}</tbody></table>
    </div>`;
  }

  // ── Segmentos de CLV (fetch bajo demanda, GET /api/clv) ───────────────────────
  function _tablaSegmentos(titulo, filas) {
    if (!filas || !filas.length) return "";
    const rows = filas.slice(0, 15).map(f => {
      const baja = f.n < 10;
      return `<tr class="${baja ? "low" : ""}">
        <td>${esc(f.segmento)}</td><td class="n">${f.n}</td>
        <td class="n" style="color:${(f.clv_medio || 0) >= 0 ? "var(--win)" : "var(--loss)"}">${fmtPctS(f.clv_medio)}</td>
        <td class="n">${fmtPct1(f.beat_rate)}</td>
        <td>${_badgeVeredicto(f.veredicto)}</td>
      </tr>`;
    }).join("");
    return `<details class="ed-fold"><summary>${titulo} (${filas.length})</summary>
      <table class="ed-table"><thead><tr><th>Segmento</th><th class="n">n</th><th class="n">CLV</th><th class="n">Beat</th><th>Veredicto</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <p class="ed-note">Filas atenuadas: menos de 10 apuestas con cierre — no saques conclusiones todavía.</p>
    </details>`;
  }

  async function _cargarClvDetalle(force) {
    if (_clvCargando || (_clvDetalle && !force)) return;
    _clvCargando = true; _clvError = null;
    const box = document.getElementById("edClvDetalle");
    if (box) box.innerHTML = `<p class="ed-note">Calculando segmentos…</p>`;
    try {
      _clvDetalle = await _apiGet("/api/clv");
    } catch (e) {
      _clvError = _errTexto(e);
    } finally {
      _clvCargando = false;
      if (box) { box.innerHTML = _renderClvDetalleBox(); box.closest(".ed-card")?.classList.toggle("ed-compact", !!box.querySelector(".ed-vacio")); }
    }
  }

  function _renderClvDetalleBox() {
    if (_clvError) return `<p class="ed-note">${esc(_clvError)} <button class="ed-btn ghost small" data-ed-action="clv-reload">Reintentar</button></p>`;
    if (!_clvDetalle) return `<p class="ed-note">Cargando…</p>`;
    const seg = _clvDetalle.segmentos || {};
    return _tablaSegmentos("Por deporte", seg.deporte)
      + _tablaSegmentos("Por tipo de mercado", seg.tipo)
      + _tablaSegmentos("Por rango de cuota", seg.rango_cuota)
      + _tablaSegmentos("Por liga", seg.liga)
      || `<p class="ed-note ed-vacio">Aún sin datos: aparece cuando tus apuestas tengan cuota de cierre. El bot la apunta solo en las apuestas prepartido cuando encuentra el partido; en las que falten, se añade al editar la apuesta, en «Ventaja real (opcional)».</p><button class="link-btn ed-ir" data-action="ver-sin-cierre">Ver las resueltas sin cuota de cierre</button>`;
  }

  // ── Comparador de canales (best-effort: cada canal tiene SU PROPIA auth) ──────
  async function _cargarComparador() {
    if (_cmpCargando) return;
    _cmpCargando = true;
    const box = document.getElementById("edComparador");
    if (box) box.innerHTML = `<p class="ed-note">Consultando canales…</p>`;
    const entradas = Object.entries(CANALES);
    const resultados = await Promise.all(entradas.map(async ([key, canal]) => {
      try {
        const resp = await fetch(`${canal.apiUrl}/api/clv`, { headers: apiHeaders() });
        if (resp.status === 401 || resp.status === 403) {
          return { key, canal, error: "auth" };
        }
        const j = await safeJson(resp);
        return { key, canal, data: j };
      } catch (e) {
        return { key, canal, error: _errTexto(e) };
      }
    }));
    _cmpCanales = resultados;
    _cmpCargando = false;
    if (box) box.innerHTML = _renderComparadorBox();
  }

  function _renderComparadorBox() {
    if (!_cmpCanales) return "";
    const activo = key => key === (_canalKey || "1");
    const filas = _cmpCanales.map(r => {
      const marcaActivo = activo(r.key) ? " · <b>este canal</b>" : "";
      if (r.error === "auth") {
        return `<tr><td>${esc(r.canal.label)}${marcaActivo}</td><td colspan="4" style="color:var(--text-3)">
          No autenticado en este canal (cada bot firma su propia sesión — ábrelo desde su WebApp para comparar)
        </td></tr>`;
      }
      if (r.error) {
        return `<tr><td>${esc(r.canal.label)}${marcaActivo}</td><td colspan="4" style="color:var(--text-3)">${esc(r.error)}</td></tr>`;
      }
      const g = r.data.global || {};
      return `<tr><td>${esc(r.canal.label)}${marcaActivo}</td>
        <td class="n">${g.n ?? 0}</td>
        <td class="n" style="color:${(g.clv_medio || 0) >= 0 ? "var(--win)" : "var(--loss)"}">${fmtPctS(g.clv_medio)}</td>
        <td class="n">${fmtPct1(g.beat_rate)}</td>
        <td>${_badgeVeredicto(g.veredicto)}</td>
      </tr>`;
    }).join("");
    return `<table class="ed-table"><thead><tr><th>Canal</th><th class="n">n</th><th class="n">CLV</th><th class="n">Beat</th><th>Veredicto</th></tr></thead>
      <tbody>${filas}</tbody></table>
      <p class="ed-note">La comparación entre canales es <b>best-effort</b>: cada canal es una instancia independiente con su propio bot y su propia sesión (INV-MINI-29); solo se lee el canal cuya autenticación coincide con la de esta pestaña. Cambia de canal con <code>?c=1/2/3</code> en la URL para ver los otros de cerca.</p>`;
  }

  function renderClv() {
    setTimeout(() => { _cargarClvDetalle(false); }, 0);
    return `<h2 class="section-header">¿Le ganas <span>al cierre?</span></h2>
      <p class="sec-intro">CLV: cuánto mejor fue tu cuota que la de cierre, justo antes del partido. Si sale positivo de forma sostenida, hay ventaja real.</p>
      ${_renderSalud()}
      ${_renderRoiReal()}
      ${_renderClvGlobal()}
      <div class="ed-card"><h3>CLV por segmento</h3>
        <div id="edClvDetalle">${_renderClvDetalleBox()}</div>
      </div>
      ${_renderValorRef()}
      ${_renderPrecio()}
      ${_renderSistema()}
      <div class="ed-card"><h3>Comparar canales</h3>
        <p class="ed-note">Compara tus canales por CLV: con pocas apuestas, el ROI depende demasiado de la suerte.</p>
        <button class="ed-btn ghost small" data-ed-action="cmp-reload">Consultar canales</button>
        <div id="edComparador" style="margin-top:8px">${_cmpCanales ? _renderComparadorBox() : ""}</div>
      </div>`;
  }

  // ── Política pre-apuesta: reglas congeladas + evaluador de picks ──────────────
  function _chipsSet(grupo, valores, activos) {
    return valores.map(v => `<button class="ed-chip ${activos.has(v) ? "active" : ""}" data-ed-toggle="${grupo}" data-ed-value="${esc(v)}">${esc(v)}</button>`).join("");
  }

  function _deportesDisponibles() {
    return [...new Set((DATA?.apuestas || []).map(a => (a.deporte || "").trim()).filter(Boolean))].sort();
  }
  function _tiposDisponibles() {
    return [...new Set((DATA?.apuestas || []).map(a => tipoDe(a)).filter(Boolean))].sort();
  }

  function _renderReglaRow(r) {
    const m = r.meta || {};
    const accionCls = r.accion === "saltar" ? "loss" : "win";
    const accionTxt = r.accion === "saltar" ? "SALTAR" : "APOSTAR";
    const filtroTxt = Object.entries(r.filtro || {})
      .filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && !v.length))
      .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join("/") : v}`).join(" · ") || "(sin filtro)";
    return `<div class="ed-rule ${r.activa ? "" : "off"}">
      <div class="top">
        <span class="nm">${esc(r.nombre)}</span>
        <span class="ed-badge ${accionCls}">${accionTxt}</span>
        ${r.activa ? "" : `<span class="ed-badge">inactiva</span>`}
        ${m.forzada ? `<span class="ed-badge warn">forzada</span>` : ""}
      </div>
      <div class="ev">${esc(filtroTxt)}</div>
      <div class="ev">Visible: n=${m.n ?? "—"}, yield ${m.yield_visible == null ? "—" : (m.yield_visible >= 0 ? "+" : "") + m.yield_visible.toFixed(3)}u ·
        Parte de prueba: n=${m.n_holdout ?? "—"}, yield ${m.yield_holdout == null ? "—" : (m.yield_holdout >= 0 ? "+" : "") + m.yield_holdout.toFixed(3)}u
        ${m.congelada_en ? ` · congelada ${esc(_fechaLarga(String(m.congelada_en)))}` : ""}</div>
      <div class="ed-cand-actions">
        <button class="ed-btn ghost small" data-ed-action="regla-toggle" data-ed-id="${r.id}" data-ed-activa="${r.activa ? "0" : "1"}">${r.activa ? "Desactivar" : "Activar"}</button>
        <button class="ed-btn danger small" data-ed-action="regla-borrar" data-ed-id="${r.id}">Borrar</button>
      </div>
    </div>`;
  }

  function _renderReglas() {
    if (_reglasError) return `<p class="ed-note">${esc(_reglasError)} <button class="ed-btn ghost small" data-ed-action="reglas-reload">Reintentar</button></p>`;
    if (!_reglas) return `<p class="ed-note">Cargando…</p>`;
    const filas = (_reglas.reglas || []);
    if (!filas.length) return `<p class="ed-note">Todavía no hay reglas congeladas. Búscalas con «Buscar el mejor filtro» del Simulador y congela las que aguanten la parte de prueba (la del historial que el buscador no usó), o crea una abajo.</p><button class="link-btn ed-ir" data-section="simulador">Abrir el Simulador</button>`;
    return filas.map(_renderReglaRow).join("");
  }

  function _renderConfigPolitica() {
    const c = _reglas?.config;
    if (!c) return "";
    return `<div class="ed-row">
      <div class="ed-kpi"><div class="l">Modo</div><div class="v" style="font-size:14px">${esc(c.modo)}</div></div>
      <div class="ed-kpi"><div class="l">Capital</div><div class="v" style="font-size:14px">${c.bankroll_definido ? "definido" : "no definido"}</div></div>
      <div class="ed-kpi"><div class="l">Kelly</div><div class="v" style="font-size:14px">${c.kelly_fraccion}× · tope ${c.kelly_tope_pct}%</div></div>
      <div class="ed-kpi"><div class="l">Parte de prueba</div><div class="v" style="font-size:14px">${Math.round((c.holdout_frac || 0) * 100)}%</div></div>
    </div>`;
  }

  async function _cargarReglas(force) {
    if (_reglas && !force) return;
    _reglasError = null;
    try {
      _reglas = await _apiGet("/api/policy");
    } catch (e) {
      _reglasError = _errTexto(e);
    }
    const box = document.getElementById("edReglas");
    if (box) box.innerHTML = _renderReglas();
    const cfg = document.getElementById("edPoliticaConfig");
    if (cfg) cfg.innerHTML = _renderConfigPolitica();
    const cfgCard = document.getElementById("edPolCfgCard");
    if (cfgCard) cfgCard.hidden = !_reglas?.config;
  }

  function _renderNuevaReglaForm() {
    const n = _nuevaRegla;
    // Plegada por defecto (se usa poco); se mantiene abierta si hay borrador o el usuario la abrió.
    const abierta = _nuevaReglaAbierta || n.nombre || n.cuota_min || n.cuota_max || n.deportes.size || n.tipos.size;
    return `<details class="ed-card ed-card-fold" id="edNuevaRegla" ${abierta ? "open" : ""}>
      <summary><h3>Nueva regla</h3></summary>
      <div class="ed-form">
        <div class="full"><label for="edRNombre">Nombre</label><input id="edRNombre" value="${esc(n.nombre)}" placeholder="ej. Basket hándicap, cuota alta"></div>
        <div class="full"><label for="edRAccion">Acción</label>
          <select id="edRAccion">
            <option value="saltar" ${n.accion === "saltar" ? "selected" : ""}>Saltar</option>
            <option value="apostar" ${n.accion === "apostar" ? "selected" : ""}>Apostar</option>
          </select>
        </div>
        <div><label for="edRCuotaMin">Cuota mín.</label><input id="edRCuotaMin" type="text" inputmode="decimal" value="${esc(n.cuota_min)}"></div>
        <div><label for="edRCuotaMax">Cuota máx.</label><input id="edRCuotaMax" type="text" inputmode="decimal" value="${esc(n.cuota_max)}"></div>
      </div>
      <div style="margin-top:8px"><div class="ed-sublabel">Deportes (sin marcar = todos)</div>
        <div class="ed-chips">${_chipsSet("deportes", _deportesDisponibles(), n.deportes)}</div></div>
      <div style="margin-top:6px"><div class="ed-sublabel">Tipos de mercado (sin marcar = todos)</div>
        <div class="ed-chips">${_chipsSet("tipos", _tiposDisponibles(), n.tipos)}</div></div>
      <div id="edRErr" class="ed-note" style="color:var(--loss)"></div>
      <button class="ed-btn" style="margin-top:8px" data-ed-action="regla-crear">Congelar regla</button>
      <p class="ed-note">Al congelarla, el servidor mide cómo le habría ido a la regla con tu historial, incluida una parte reservada que el buscador nunca vio (para no engañarse con un ajuste a la medida). Esa evidencia no se puede cambiar desde aquí.</p>
    </details>`;
  }

  async function _crearRegla() {
    const nombre = document.getElementById("edRNombre")?.value.trim() || "";
    const accion = document.getElementById("edRAccion")?.value || "saltar";
    const cuota_min = parseFloat(String(document.getElementById("edRCuotaMin")?.value || "").replace(",", "."));
    const cuota_max = parseFloat(String(document.getElementById("edRCuotaMax")?.value || "").replace(",", "."));
    const errBox = document.getElementById("edRErr");
    if (errBox) errBox.textContent = "";
    if (!nombre) { if (errBox) errBox.textContent = "Ingresa un nombre."; return; }
    const filtro = {};
    if (_nuevaRegla.deportes.size) filtro.deportes = [..._nuevaRegla.deportes];
    if (_nuevaRegla.tipos.size) filtro.tipos = [..._nuevaRegla.tipos];
    if (!isNaN(cuota_min)) filtro.cuota_min = cuota_min;
    if (!isNaN(cuota_max)) filtro.cuota_max = cuota_max;
    await _enviarRegla({ nombre, accion, filtro });
  }

  async function _enviarRegla(body, forzar) {
    const errBox = document.getElementById("edRErr");
    const btn = document.querySelector("[data-ed-action='regla-crear']");
    if (btn) { btn.disabled = true; btn.textContent = "Evaluando…"; }
    try {
      const payload = forzar ? { ...body, forzar: true } : body;
      const resp = await fetch(`${API_URL}/api/policy`, { method: "POST", headers: apiHeaders(), body: JSON.stringify(payload) });
      const j = await resp.json().catch(() => ({}));
      if (resp.status === 409 && j.error === "holdout_no_positivo") {
        if (errBox) {
          errBox.innerHTML = `${esc(j.detalle || "")} <button class="ed-btn ghost small" data-ed-action="regla-forzar" style="margin-top:6px">Congelar de todos modos</button>`;
          errBox.dataset.pending = JSON.stringify(body);
        }
        return;
      }
      if (!resp.ok || j.error) throw new Error(j.error || `HTTP ${resp.status}`);
      _nuevaRegla = { nombre: "", accion: "saltar", deportes: new Set(), tipos: new Set(), cuota_min: "", cuota_max: "" };
      haptic("success");
      await _cargarReglas(true);
      const sec = document.getElementById("politica");
      if (sec) sec.innerHTML = renderPolitica();
    } catch (e) {
      if (errBox) errBox.textContent = _errTexto(e);
      haptic("error");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Congelar regla"; }
    }
  }

  function _renderEvaluador() {
    const p = _evalPick;
    let resultadoHtml = "";
    // INV-MINI-61: el error de validación va bajo el campo de la cuota; el resto, bajo el botón.
    if (_evalError && !_evalErrCuota) resultadoHtml = `<p class="ed-note" style="color:var(--loss)" role="alert">${esc(_evalError)}</p>`;
    else if (_evalResultado) {
      const ev = _evalResultado.evaluacion;
      const cls = ev.decision === "saltar" ? "saltar" : ev.decision === "apostar" ? "apostar" : "";
      resultadoHtml = `<div class="ed-decision ${cls}">
        <b>${ev.decision === "saltar" ? "SALTAR" : ev.decision === "apostar" ? "APOSTAR" : ev.decision === "neutral" ? "Neutral" : "Sin datos"}</b><br>
        ${esc(ev.razon || "")}
        ${ev.decision === "apostar" ? `<br><b>Stake sugerido: ${fmt(ev.stake_sugerido)}</b>` : ""}
      </div>`;
    }
    return `<div class="ed-card">
      <h3>Consultar un pick</h3>
      <p class="ed-note">¿Qué diría el sistema de este pick, sin registrarlo?</p>
      <div class="ed-form">
        <div><label for="edEDeporte">Deporte</label><input id="edEDeporte" value="${esc(p.deporte)}" placeholder="ej. Fútbol"></div>
        <div><label for="edELiga">Liga <span class="m-hint">(opcional)</span></label><input id="edELiga" value="${esc(p.liga)}"></div>
        <div><label for="edETipo">Tipo de apuesta</label><input id="edETipo" value="${esc(p.tipo_apuesta)}" placeholder="ej. Más de 2.5 goles"></div>
        <div><label for="edECuota">Cuota</label><input id="edECuota" type="text" inputmode="decimal" value="${esc(p.cuota)}" placeholder="ej. 1.90"${_evalErrCuota ? ` aria-invalid="true" aria-describedby="edECuotaErr"` : ""}>${_evalErrCuota ? `<p class="m-field-err" id="edECuotaErr" role="alert">${esc(_evalError)}</p>` : ""}</div>
        <div><label for="edEFecha">Fecha</label><input id="edEFecha" type="date" value="${esc(p.fecha_partido)}"></div>
        <div><label for="edEHora">Hora</label><input id="edEHora" type="time" value="${esc(p.hora_partido)}"></div>
      </div>
      <button class="ed-btn" style="margin-top:8px" data-ed-action="pick-evaluar">${_evalCargando ? "Consultando…" : "Consultar"}</button>
      <div style="margin-top:8px">${resultadoHtml}</div>
    </div>`;
  }

  // Guarda lo escrito en «Nueva regla» antes de repintar Política (si no, Consultar lo borraba).
  function _guardarBorradorRegla() {
    const v = id => document.getElementById(id)?.value;
    if (v("edRNombre") != null) _nuevaRegla.nombre = v("edRNombre");
    if (v("edRAccion") != null) _nuevaRegla.accion = v("edRAccion");
    if (v("edRCuotaMin") != null) _nuevaRegla.cuota_min = v("edRCuotaMin");
    if (v("edRCuotaMax") != null) _nuevaRegla.cuota_max = v("edRCuotaMax");
  }

  let _evalErrCuota = false;
  async function _evaluarPick() {
    _guardarBorradorRegla();
    _evalPick.deporte = document.getElementById("edEDeporte")?.value.trim() || "";
    _evalPick.liga = document.getElementById("edELiga")?.value.trim() || "";
    _evalPick.tipo_apuesta = document.getElementById("edETipo")?.value.trim() || "";
    _evalPick.cuota = (document.getElementById("edECuota")?.value.trim() || "").replace(",", ".");
    _evalPick.fecha_partido = document.getElementById("edEFecha")?.value || "";
    _evalPick.hora_partido = document.getElementById("edEHora")?.value || "";
    _evalErrCuota = false;
    if (!(parseFloat(_evalPick.cuota) > 1.0)) {
      _evalError = _evalPick.cuota ? "La cuota tiene que ser un número decimal mayor que 1 (por ejemplo 1.90)." : "Escribe la cuota del pick (por ejemplo 1.90).";
      _evalErrCuota = true; _evalResultado = null;
      const sec = document.getElementById("politica"); if (sec) sec.innerHTML = renderPolitica();
      document.getElementById("edECuota")?.focus();
      return;
    }
    _evalCargando = true; _evalError = null;
    const sec0 = document.getElementById("politica"); if (sec0) sec0.innerHTML = renderPolitica();
    try {
      _evalResultado = await _apiPost("/api/policy/evaluate", _evalPick);
    } catch (e) {
      _evalError = _errTexto(e); _evalResultado = null;
    } finally {
      _evalCargando = false;
      const sec = document.getElementById("politica"); if (sec) sec.innerHTML = renderPolitica();
    }
  }

  function renderPolitica() {
    setTimeout(() => { _cargarReglas(false); }, 0);
    return `<h2 class="section-header">Política <span>pre-apuesta</span></h2>
      <p class="sec-intro">Filtros que fijas <b>antes</b> de apostar. «Consultar un pick» te dice si una apuesta cumple alguno. Una regla congelada ya no se cambia, para medirla solo con apuestas nuevas.</p>
      <div class="ed-card" id="edPolCfgCard"${_reglas?.config ? "" : " hidden"}><h3>Configuración activa</h3><div id="edPoliticaConfig">${_renderConfigPolitica()}</div>
        <p class="ed-note">Esta configuración la cambia el administrador del bot; no se puede editar desde la app.</p></div>
      ${_renderEvaluador()}
      <div class="ed-card"><h3>Reglas congeladas</h3><div id="edReglas">${_renderReglas()}</div></div>
      ${_renderNuevaReglaForm()}`;
  }

  // ── Delegación de eventos propia (data-ed-*) ──────────────────────────────────
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-ed-action]");
    if (!el) {
      const toggle = e.target.closest("[data-ed-toggle]");
      if (toggle) {
        const grupo = toggle.dataset.edToggle, valor = toggle.dataset.edValue;
        const set = _nuevaRegla[grupo];
        if (set) { set.has(valor) ? set.delete(valor) : set.add(valor); toggle.classList.toggle("active"); }
      }
      return;
    }
    const act = el.dataset.edAction;
    if (act === "clv-reload") { _cargarClvDetalle(true); return; }
    if (act === "cmp-reload") { haptic("light"); _cargarComparador(); return; }
    if (act === "reglas-reload") { _cargarReglas(true); return; }
    if (act === "regla-crear") { _crearRegla(); return; }
    if (act === "regla-forzar") {
      const box = document.getElementById("edRErr");
      const pending = box?.dataset.pending ? JSON.parse(box.dataset.pending) : null;
      if (pending) _enviarRegla(pending, true);
      return;
    }
    if (act === "regla-toggle") {
      const id = el.dataset.edId, activa = el.dataset.edActiva === "1";
      _apiPost(`/api/policy/${id}/active`, { activa }, "POST")
        .then(() => _cargarReglas(true)).catch(err => _avisar(_errTexto(err)));
      return;
    }
    if (act === "regla-borrar") {
      const id = el.dataset.edId;
      if (!confirm("¿Borrar esta regla?")) return;
      _apiDelete(`/api/policy/${id}`)
        .then(() => _cargarReglas(true)).catch(err => _avisar(_errTexto(err)));
      return;
    }
    if (act === "pick-evaluar") { _evaluarPick(); return; }
  });

  // ── Modal de alta/edición: campos opcionales de ventaja real (casa/cierre/mejor) ──
  // openModal/submitBet viven en app.js; aquí solo se ENGANCHA vía delegación propia
  // (no se toca su listener) leyendo/escribiendo los inputs que _extenderModal inserta.
  const _origOpenModal = window.openModal;
  window.openModal = function (rowId) {
    _origOpenModal(rowId);
    _extenderModal(rowId);
  };

  // ¿El pick se consultó pero la referencia no ofrecía su línea? → abrir el bloque manual.
  function _refPendiente(a) {
    return (a.ref_pick_fuente || "").toLowerCase() === "consenso";
  }

  function _refEstado(a) {
    const f = (a.ref_pick_fuente || "").toLowerCase();
    const nom = esc(DATA?.valor_ref?.nombre_ref || "1xBet");
    if (!f) return "";
    if (f === "consenso") {
      return `<p class="ed-note">${nom} no envía al bot la línea de este ticket (solo su línea principal). Cárgala aquí desde tu app para medir el EV.</p>`;
    }
    const manual = f.endsWith("_manual");
    return `<p class="ed-note">Guardado${manual ? " (a mano)" : " (automático)"}: ${nom} ${esc(String(a.cuota_ref_pick || "—"))} · justa ${esc(String(a.cuota_ref_pick_justa || "—"))}${typeof a.ev_pick === "number" ? ` · EV ${fmtPctS(a.ev_pick)}` : ""}. Rellena abajo solo si quieres corregirlo.</p>`;
  }

  function _extenderModal(rowId) {
    const body = document.querySelector("#gModal .m-body");
    if (!body) return;
    const a = (rowId !== null) ? (_findApuestaByRowId(rowId) || {}) : {};
    const nomRef = esc(DATA?.valor_ref?.nombre_ref || "1xBet");
    const wrap = document.createElement("div");
    wrap.innerHTML = `<details class="ed-fold" style="margin-top:10px">
      <summary>Ventaja real (opcional)</summary>
      <div class="ed-form" style="margin-top:8px">
        <div><label for="edMCasa">Casa de apuestas</label><input id="edMCasa" class="m-input" value="${esc(a.casa || "")}" placeholder="ej. Bet365"></div>
        <div><label for="edMCuotaMejor">Cuota mejor vista</label><input id="edMCuotaMejor" class="m-input" type="text" inputmode="decimal" value="${esc(a.cuota_mejor || "")}" placeholder="ej. 2.05"></div>
        <div><label for="edMCasaMejor">Casa de la mejor cuota</label><input id="edMCasaMejor" class="m-input" value="${esc(a.casa_mejor || "")}" placeholder="ej. Pinnacle"></div>
        <div><label for="edMCuotaCierre">Cuota de cierre</label><input id="edMCuotaCierre" class="m-input" type="text" inputmode="decimal" value="${esc(a.cuota_cierre || "")}" placeholder="ej. 1.95"></div>
      </div>
      <p class="ed-note">La cuota de cierre es el precio del mercado justo antes de que empiece el partido — cárgala a mano si no tienes captura automática, para medir tu CLV.</p>
    </details>
    <details class="ed-fold" style="margin-top:10px" ${_refPendiente(a) ? "open" : ""}>
      <summary>Cuotas de ${nomRef} (desde tu app)</summary>
      ${_refEstado(a)}
      <div class="ed-form" style="margin-top:8px">
        <div><label for="edMRefLado">Tu lado (p. ej. Más de 7)</label><input id="edMRefLado" class="m-input" type="text" inputmode="decimal" placeholder="ej. 1.86"></div>
        <div><label for="edMRefOtro">Lado contrario (Menos de 7)</label><input id="edMRefOtro" class="m-input" type="text" inputmode="decimal" placeholder="ej. 1.90"></div>
        <div><label for="edMRefEmpate">Empate (solo 1X2 de fútbol)</label><input id="edMRefEmpate" class="m-input" type="text" inputmode="decimal" placeholder="—"></div>
      </div>
      <p class="ed-note">Copia de la app de ${nomRef} los dos lados de la <b>misma línea</b> que tu ticket. El bot les quita el margen y calcula el EV contra ${nomRef}; ese pick entra en «Valor al apostar».</p>
    </details>`;
    // `.m-foot` es HERMANO de `.m-body` (no su hijo). INV-MINI-61: los desplegables van
    // antes de la zona de borrar, que queda siempre al final de la hoja.
    const zonaBorrar = body.querySelector(".m-zona-borrar");
    if (zonaBorrar) zonaBorrar.parentNode.insertBefore(wrap, zonaBorrar); else body.appendChild(wrap);
  }

  const _origSubmitBet = window.submitBet;
  window.submitBet = async function () {
    // Intercepta el payload justo antes del fetch: como app.js no expone un hook,
    // envolvemos fetch temporalmente para inyectar los campos extra en el body de
    // /api/bets ó /api/bets/:id, sin duplicar la lógica de validación/parlay/edición.
    const casa = document.getElementById("edMCasa")?.value.trim();
    const dec = id => (document.getElementById(id)?.value.trim() || "").replace(",", ".");
    const cuotaMejor = dec("edMCuotaMejor");
    const casaMejor = document.getElementById("edMCasaMejor")?.value.trim();
    const cuotaCierre = dec("edMCuotaCierre");
    const refLado = dec("edMRefLado");
    const refOtro = dec("edMRefOtro");
    const refEmpate = dec("edMRefEmpate");
    const extra = {};
    if (casa) extra.casa = casa;
    if (cuotaMejor) extra.cuota_mejor = cuotaMejor;
    if (casaMejor) extra.casa_mejor = casaMejor;
    if (cuotaCierre) extra.cuota_cierre = cuotaCierre;
    // Las cuotas de la referencia van juntas; si falta un lado el servidor responde 400
    // con un mensaje claro (la mini-app no calcula nada, INV-MINI-02).
    if (refLado || refOtro || refEmpate) {
      extra.ref_lado = refLado || "";
      extra.ref_otro = refOtro || "";
      if (refEmpate) extra.ref_empate = refEmpate;
    }

    if (!Object.keys(extra).length) return _origSubmitBet();

    const originalFetch = window.fetch;
    window.fetch = function (url, opts) {
      if (opts && typeof url === "string" && url.includes("/api/bets") && opts.body) {
        try {
          const body = JSON.parse(opts.body);
          Object.assign(body, extra);
          opts = { ...opts, body: JSON.stringify(body) };
        } catch (_) { /* body no era el payload de la apuesta: no tocar */ }
      }
      return originalFetch(url, opts);
    };
    try {
      await _origSubmitBet();
    } finally {
      window.fetch = originalFetch;
    }
  };
})();
