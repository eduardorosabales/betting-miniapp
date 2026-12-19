    // FIX: API_URL configurable vía meta tag, fallback al dominio Railway.
    // En el <head>: <meta name="api-url" content="https://...">
    // ── Selector de canal (INV-MINI-29) ───────────────────────────────────────
    // Un MISMO deploy sirve varios canales TOTALMENTE INDEPENDIENTES: el backend
    // de cada canal es una instancia propia de betting-stats-bot con su PROPIA
    // base de datos (stats separadas). Se elige con ?c=<clave> en la URL del
    // WebApp (configurada en BotFather) o del navegador. Sin ?c → canal por
    // defecto (el del meta api-url), 100% compatible con el comportamiento actual.
    // IMPORTANTE: todo host que aparezca aquí DEBE estar en connect-src de la CSP
    // del index.html (INV-MINI-20, host exacto sin comodín). Al añadir/editar un
    // canal: (1) pon su URL real aquí, (2) añádela a connect-src, (3) sube el ?v=
    // de los <script> (INV-MINI-28).
    const _API_DEFAULT = (
      document.querySelector('meta[name="api-url"]')?.content
      || "https://betting-stats-bot-production.up.railway.app"
    );
    // `bot` = @username del bot de cada canal (para el login web fuera de Telegram;
    // dentro de Telegram el initData ya viene firmado por el bot que abre el WebApp).
    const _BOT_DEFAULT = document.querySelector('meta[name="tg-bot-username"]')?.content || "";
    const CANALES = {
      "1": { apiUrl: _API_DEFAULT, label: "Canal 1", bot: _BOT_DEFAULT },
      "2": { apiUrl: "https://web-production-aa47e.up.railway.app", label: "Canal 2", bot: "tubettingstats2bot" },
      "3": { apiUrl: "https://betting-stats-bot-canal3-production.up.railway.app", label: "Canal 3", bot: "HBCBettingStats_bot" },
    };
    const _canalKey = new URLSearchParams(location.search).get("c");
    const CANAL = CANALES[_canalKey] || CANALES["1"];
    const API_URL = CANAL.apiUrl;
    // Indicador visible del canal activo (solo si no es el canal por defecto),
    // para no confundir stats de canales independientes. Sin eventos ni HTML
    // crudo: solo document.title (INV-MINI-13).
    if (CANAL !== CANALES["1"]) {
      document.title = "Betting Stats · " + CANAL.label;
    }
    // ── Iconos (INV-MINI-44): trazos SVG propios en lugar de emojis en la UI de la app.
    // Strings estáticos (sin datos del usuario); edge.js/pico.js los reusan vía ico().
    const ICON = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
      chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
      list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3.5 6h.01"/><path d="M3.5 12h.01"/><path d="M3.5 18h.01"/>',
      sliders: '<path d="M20 7h-9"/><path d="M14 17H4"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
      refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
      share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
      plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
      chevL: '<path d="m15 18-6-6 6-6"/>',
      chevR: '<path d="m9 18 6-6-6-6"/>',
      chevD: '<path d="m6 9 6 6 6-6"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
      coins: '<circle cx="9" cy="9" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18"/><path d="M8 7h1v4"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      minus: '<path d="M5 12h14"/>',
      up: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
      down: '<path d="m7 7 10 10"/><path d="M17 8v9H8"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      chartBar: '<path d="M3 3v18h18"/><path d="M8 17v-5"/><path d="M13 17V8"/><path d="M18 17v-3"/>',
      logo: '<path d="M5 20v-7"/><path d="M12 20V5"/><path d="M19 20v-10"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5L9 20"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
      sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4"/><path d="M21 5h-4"/>',
      alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    };
    const ico = (n, cls) => `<svg class="ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;

    const tg = window.Telegram?.WebApp;
    const _isLowGPU = navigator.userAgent.includes("Linux") && !navigator.userAgent.includes("Android");
    // ── Tema: hereda el modo claro/oscuro del cliente Telegram ────────────────────
    // Mapea themeParams → variables CSS de superficie/texto. Los colores SEMÁNTICOS
    // (win=verde, loss=rojo, pend=ámbar, accent) NO cambian con el tema: significan lo
    // mismo en claro y oscuro. Sin themeParams (fuera de Telegram o cliente viejo) se
    // conserva la paleta oscura del :root.
    function applyTelegramTheme() {
      if (!tg) return;
      const dark = (tg.colorScheme || "dark") !== "light";
      const root = document.documentElement;
      // Marcador de tele (INV-MINI-51): Telegram solo decide claro u oscuro. Los colores
      // son los del sistema (:root y :root[data-theme="light"] en index.html), así la app
      // se ve igual con cualquier tema de Telegram y los contrastes AA quedan medidos.
      root.dataset.theme = dark ? "dark" : "light";
      // La carcasa es verde de cancha en los dos temas: la barra de Telegram la acompaña.
      try { tg.setHeaderColor("#0B2A1F"); } catch (_) {}
      try { tg.setBackgroundColor(dark ? "#0B2A1F" : "#E2E8DE"); } catch (_) {}
      try { if (tg.setBottomBarColor) tg.setBottomBarColor("#071C14"); } catch (_) {}
    }
    // Helpers de color para themeParams (siempre "#rrggbb"); si no es hex, se devuelve tal cual.
    function _hexRgb(h) {
      const m = /^#?([0-9a-f]{6})$/i.exec(String(h || "").trim());
      if (!m) return null;
      const n = parseInt(m[1], 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    }
    function _lum(h) {
      const c = _hexRgb(h); if (!c) return null;
      const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    }
    function _contrast(a, b) { const x = _lum(a), y = _lum(b); if (x == null || y == null) return 21; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    // Acerca `fg` hacia `toward` (el color de texto) hasta lograr `min`:1 sobre `bg`.
    function _ensureContrast(fg, bg, toward, min) {
      if (!fg || !bg || !toward || !_hexRgb(fg) || !_hexRgb(bg) || !_hexRgb(toward)) return fg;
      let c = fg;
      for (let t = 0.1; _contrast(c, bg) < min && t <= 1; t += 0.1) c = _mixHex(fg, toward, t);
      return c;
    }
    function _hexAlpha(h, a) { const c = _hexRgb(h); return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : h; }
    function _mixHex(a, b, t) {
      const x = _hexRgb(a), y = _hexRgb(b);
      if (!x || !y) return a;
      return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
    }
    function refreshChartsTheme() {
      if (typeof Chart === "undefined") return;
      Object.keys(charts).forEach(destroyChart);
      initCharts();
    }
    if (tg) {
      tg.ready();
      if (tg.isVersionAtLeast("6.1")) tg.expand();
      tg.disableVerticalSwipes();
      applyTelegramTheme();
      tg.onEvent("themeChanged", () => { applyTelegramTheme(); refreshChartsTheme(); });
      if (tg.platform === "tdesktop" || tg.platform === "weba" || tg.platform === "webk" || tg.platform === "webz" || _isLowGPU) {
        document.documentElement.classList.add("no-blur");
      }
    }
    if ((document.documentElement.classList.contains("no-blur") || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) && typeof Chart !== "undefined") {
      Chart.defaults.animation = false;
      Chart.defaults.animations = {};
    } else if (typeof Chart !== "undefined") {
      // Al cambiar de pestaña las gráficas se recrean: 300 ms en vez del segundo por defecto.
      // Solo la duración: reemplazar el objeto entero borra la curva («this._fn is not a function»).
      Chart.defaults.animation.duration = 300;
    }

    // ── Sesión web (Telegram Login Widget) ───────────────────────────────────────
    // Guarda { token, user } en sessionStorage después de autenticarse con el Widget
    // (INV-MINI-04: nunca tokens en localStorage). Muere con la pestaña. Una clave por
    // canal: cada canal es un backend distinto y su token no sirve en los otros.
    // Permite usar la app desde cualquier navegador sin Telegram abierto.
    const _SESSION_KEY = "bsw_session_c" + (CANALES[_canalKey] ? _canalKey : "1");
    try { localStorage.removeItem("bsw_session"); } catch (_) {} // borra la clave antigua persistente
    function _loadSession() {
      try { return JSON.parse(sessionStorage.getItem(_SESSION_KEY) || "null"); } catch (_) { return null; }
    }
    function _saveSession(d) {
      try { sessionStorage.setItem(_SESSION_KEY, JSON.stringify(d)); } catch (_) {}
    }
    function _clearSession() {
      try { sessionStorage.removeItem(_SESSION_KEY); } catch (_) {}
    }
    let _webSession = _loadSession(); // { token, user } | null
    function _isAuthed() { return !!(tg?.initData) || !!_webSession?.token; }

    // Callback global que invoca el widget de Telegram al completar el login.
    window.onTelegramAuth = async function(data) {
      const errEl = document.getElementById("web-login-err");
      if (errEl) errEl.textContent = "";
      try {
        const resp = await fetch(API_URL + "/api/session/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        let j = null;
        try { j = await resp.json(); } catch (_) { j = null; }
        if (!resp.ok || !j) {
          const porEstado = {
            401: "Telegram no pudo confirmar tu identidad. Vuelve a pulsar el botón de inicio de sesión.",
            403: "Tu cuenta de Telegram no tiene acceso a este canal. Pide acceso al administrador.",
            429: "Demasiados intentos. Espera un minuto y vuelve a probar.",
          };
          throw new Error(porEstado[resp.status] || (resp.status >= 500
            ? "El servidor no responde. Prueba de nuevo en unos minutos."
            : "No se pudo iniciar sesión. Prueba de nuevo."));
        }
        _webSession = { token: j.token, user: j.user };
        _saveSession(_webSession);
        document.getElementById("web-login").style.display = "none";
        await cargarDatos();
      } catch (err) {
        if (errEl) errEl.textContent = err?.message && !/fetch|network/i.test(err.message) ? err.message : "Sin conexión con el servidor. Revisa tu red y prueba de nuevo.";
      }
    };

    // Inyecta el widget de Telegram Login del bot del canal ACTIVO (INV-MINI-29).
    // Método dinámico oficial del widget; el bot por defecto sale del meta
    // tg-bot-username. Una sola vez por carga.
    let _loginWidgetDone = false;
    function _setupLoginWidget() {
      if (_loginWidgetDone) return;
      const cont = document.getElementById("tg-widget-container");
      if (!cont || !CANAL.bot) return;
      _loginWidgetDone = true;
      cont.textContent = "";
      // INV-MINI-63: el widget convierte `data-onauth` en función con eval(), que la CSP bloquea
      // (sin 'unsafe-eval', INV-MINI-48) y el botón no llegaba a salir. Antes de eval() prueba
      // window.execScript: lo definimos para que devuelva el manejador sin evaluar ningún texto.
      window.execScript = () => (user) => window.onTelegramAuth(user);
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://telegram.org/js/telegram-widget.js?22";
      s.setAttribute("data-telegram-login", CANAL.bot);
      s.setAttribute("data-size", "large");
      s.setAttribute("data-onauth", "onTelegramAuth(user)");
      s.setAttribute("data-request-access", "write");
      cont.appendChild(s);
    }
    function showLoginScreen() {
      const el = document.getElementById("web-login");
      if (!el) return;
      _setupLoginWidget();
      const sub = el.querySelector(".wl-sub");
      if (sub && CANAL?.label) sub.textContent = `Inicia sesión con Telegram para ver las estadísticas de ${CANAL.label}.`;
      // Si el botón de Telegram no llega (sin red, bloqueado o canal sin bot), decirlo en vez de dejar la tarjeta vacía.
      setTimeout(() => {
        const cont = document.getElementById("tg-widget-container");
        const errEl = document.getElementById("web-login-err");
        if (cont && !cont.querySelector("iframe") && errEl && !errEl.textContent) {
          errEl.innerHTML = `No se pudo cargar el botón de Telegram. Revisa tu conexión y recarga la página, o abre la app desde el bot.<br><button class="link-btn" data-action="recargar-pagina">Recargar</button>`;
        }
      }, 6000);
      el.style.display = "flex";
      document.getElementById("bottomNav").style.display = "none";
      document.getElementById("app").innerHTML = "";
    }

    async function logout() {
      try {
        if (_webSession?.token) {
          await fetch(API_URL + "/api/session/logout", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + _webSession.token },
          });
        }
      } catch (_) {}
      _webSession = null;
      _clearSession();
      showLoginScreen();
    }

    // ── Auth para endpoints CRUD ──────────────────────────────────────────────────
    // §7.2: parseo de respuesta con mensaje user-friendly por status. Evita exponer
    // errores crípticos de parseo ("Unexpected token <") cuando el proxy de Railway
    // devuelve un cuerpo no-JSON (502/503/504/413).
    async function safeJson(resp) {
      let j = null;
      try { j = await resp.json(); } catch (_) { j = null; }
      if (!resp.ok || j === null) {
        const byStatus = {
          413: "La imagen pesa demasiado. Recórtala o usa otra captura.",
          429: "Demasiadas peticiones seguidas, o se agotó el presupuesto del día. Prueba más tarde.",
          502: "El servidor no está disponible. Prueba de nuevo en unos segundos.",
          503: "El servidor no está disponible. Prueba de nuevo en unos segundos.",
          504: "El servidor tardó demasiado. Prueba de nuevo.",
        };
        throw new Error((j && j.error) || byStatus[resp.status] || "El servidor falló. Prueba de nuevo en unos minutos.");
      }
      return j;
    }
    // Texto para el usuario a partir de un error: nunca «Failed to fetch» ni «HTTP 500» a secas.
    function _errTexto(err) {
      const m = String(err?.message || "");
      if (err?.name === "AbortError") return "El servidor tardó demasiado. Prueba de nuevo.";
      if (/failed to fetch|networkerror|load failed|network/i.test(m)) return "Sin conexión con el servidor. Revisa tu red y prueba de nuevo.";
      if (!m || /^(HTTP|Error) \d{3}$/.test(m)) return "El servidor falló. Prueba de nuevo en unos minutos.";
      // INV-MINI-57: una excepción de JavaScript (TypeError, SyntaxError…) viene en inglés y no le dice nada al usuario.
      if (err?.name && err.name !== "Error") return "Algo salió mal al leer la respuesta. Prueba de nuevo.";
      return m;
    }
    // §7.2: reintenta automáticamente SOLO en 503/504 (servicio no disponible),
    // nunca en 4xx. Backoff corto. Las mutaciones no se reintentan (no idempotentes).
    // fetch con tiempo límite (AbortError al vencer): ninguna acción se queda colgada
    // en «Guardando…» con red lenta. Respeta un signal propio si se pasa.
    async function fetchConTimeout(url, opts = {}, ms = 20000) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), ms);
      if (opts.signal) opts.signal.addEventListener("abort", () => ctrl.abort(), { once: true });
      try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
      finally { clearTimeout(t); }
    }
    async function fetchRetry503(url, opts, attempts = 3) {
      let res;
      for (let i = 0; i < attempts; i++) {
        res = await fetch(url, opts);
        if ((res.status === 503 || res.status === 504) && i < attempts - 1) {
          await new Promise(r => setTimeout(r, 600 * (i + 1)));
          continue;
        }
        return res;
      }
      return res;
    }
    function apiHeaders(extra = {}) {
      const headers = { "Content-Type": "application/json", ...extra };
      if (tg?.initData) {
        headers["X-Telegram-Init-Data"] = tg.initData;
      } else if (_webSession?.token) {
        headers["Authorization"] = "Bearer " + _webSession.token;
      }
      return headers;
    }
    const _noBlur = document.documentElement.classList.contains("no-blur");
    // Desplazamiento suave salvo con «reducir movimiento» o en equipos lentos.
    const _suave = () => (_noBlur || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ? "auto" : "smooth";
    // Lee una variable CSS (resuelta) para alimentar colores de Chart.js según el tema activo.
    const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || undefined;

    const _CHART_NOMBRE = {
      chartCumulative: "Gráfica del neto acumulado", chartMonthlyPL: "Gráfica de ganancia y pérdida por mes",
      chartNeto: "Gráfica del neto por día", chartMeses: "Gráfica de apuestas por mes",
      chartDep: "Gráfica del neto por deporte", chartTipoMix: "Gráfica de la mezcla por tipo de apuesta",
      chartTipo: "Gráfica del rendimiento por tipo de apuesta", chartRolling: "Gráfica del ROI de cada ${VENTANA} apuestas seguidas",
      chartCompounding: "Gráfica del interés compuesto",
    };
    /* Renderiza un canvas o un botón lazy según el entorno */
    function chartPlaceholder(canvasId, makeKey, tall = false) {
      const cls = tall ? "chart-wrap-tall" : "chart-wrap";
      if (_noBlur && window.innerWidth < 768) {
        return `<div class="${cls}" id="cwrap-${canvasId}" style="display:flex;align-items:center;justify-content:center;background:var(--card2);border-radius:var(--radius-md)"><button class="lazy-chart-btn" data-action="load-lazy-chart" data-canvas-id="${canvasId}" data-make-key="${makeKey}">${ico("chartBar", "ico-sm")}Cargar las gráficas</button></div>`;
      }
      return `<div class="${cls}"><canvas id="${canvasId}" aria-label="${_CHART_NOMBRE[canvasId] || "Gráfica"}" role="img"></canvas></div>`;
    }

    function loadLazyChart(canvasId, makeKey) {
      const wrap = document.getElementById("cwrap-" + canvasId);
      if (!wrap) return;
      wrap.removeAttribute("id");
      wrap.innerHTML = `<canvas id="${canvasId}"></canvas>`;
      if (makeKey === "meses") makeChartMeses();
      else if (makeKey === "dep") makeChartDep();
      else if (makeKey === "rolling") makeChartRolling();
      else if (makeKey === "cumulative") makeChartCumulative();
      else if (makeKey === "tipomix") makeChartTipoMix();
      else if (makeKey === "monthlypl") makeChartMonthlyPL();
      else if (makeKey === "bt2") makeChartCompounding();
    }

    let DATA = null, filtroDeporte = "Todos", filtroEquipo = "";
    let mesActual = null, mesesDisponibles = [];
    let charts = {}, tabActual = "resumen", cargando = false;
    // Saira llega sin bloquear (font-display: swap): las gráficas dibujadas antes se repintan con la fuente buena.
    document.fonts?.ready?.then(() => Object.values(charts).forEach(c => { try { c?.update?.("none"); } catch (_) {} }));
    let _renderedSections = new Set();
    // Momentum (B4): N y tipo de racha seleccionados + set de row_id para filtrar
    // el Wager Log ("Filtrar historial a estos picks"). null = sin filtro activo.
    let momentumN = 1, momentumTipo = "win", filtroMomentumIds = null, filtroIdsTitulo = "picks de esta racha";
    // INV-MINI-58: liquidaciones que no se guardaron; la fila lo dice hasta que se reintente.
    const _liqFallidas = new Map();
    const _filtroVencidas = () => !!filtroMomentumIds && filtroIdsTitulo === "pendientes vencidas";
    // INV-MINI-60: filtro de estado propio en el Historial (antes, solo desde el aviso de Resumen).
    let filtroSinLiq = false;
    const _esPend = a => !["win", "loss", "void"].includes(a.status);
    // INV-MINI-61: la cuenta del chip «Sin liquidar» respeta el deporte elegido.
    const _nSinLiq = () => DATA.apuestas.filter(a => _esPend(a) && (filtroDeporte === "Todos" || a.deporte === filtroDeporte)).length;
    // Letra de la pestaña de estado: G/P/N resueltas; J pendiente por jugarse; V pendiente vencida.
    // INV-MINI-59: la leyenda nombra solo las letras que se ven, y cada par letra–texto va junto.
    // INV-MINI-61: la vencida no lleva letra sino un reloj (y su fecha va en ámbar).
    const _LEYENDA = [["G", "win", "ganada"], ["P", "loss", "perdida"], ["J", "pend", "por jugarse"], ["V", "pend", "vencida, sin liquidar"], ["N", "void", "nula"]];
    const _dotTxt = l => l === "V" ? ico("clock", "ico-dot") : l;
    const _marcaEstado = a => _dotTxt(_letraEstado(a));
    function _leyendaHtml(lista, cls) {
      const hay = new Set(lista.map(a => _letraEstado(a)));
      const it = _LEYENDA.filter(([l]) => hay.has(l));
      return it.length ? `<p class="status-legend${cls ? ` ${cls}` : ""}">${it.map(([l, c, t]) => `<span class="leg-i"><span class="bet-dot ${c}" aria-hidden="true">${_dotTxt(l)}</span>${t}</span>`).join(" ")}</p>` : "";
    }
    const _letraEstado = a => _STATUS_LETRA[a.status] || (_diaDe(a) && _diaDe(a) < _hoyMx() ? "V" : "J");
    // Wager Log (B8): orden y paginación 100% cliente sobre DATA.apuestas.
    let wlSortCol = "fecha", wlSortDir = "desc", wlPage = 1;
    const WL_PAGE_SIZE = 50;
    // Monthly P/L (B6): toggle mensual/semanal del chart de neto por período.
    let monthlyPLVista = "mensual";
    // Caché del análisis IA: localStorage (persiste entre cierres/reaperturas de
    // la mini-app en Telegram). sessionStorage NO servía porque Telegram lo borra
    // al cerrar el webview, forzando un análisis nuevo en cada sesión.
    // Namespaced por canal (INV-MINI-29): sin esto, dos bots comparten el mismo
    // origen (misma miniapp) y por tanto el mismo localStorage, así que el análisis
    // de un canal se veía también en el otro.
    const _PATRONES_LS_KEY = "betstats_patrones_cache_c" + (_canalKey || "1");
    let _patronesData = null, _patronesCargando = false, _patronesPeekDone = false;

    function _cargarPatronesGuardados() {
      try {
        const raw = localStorage.getItem(_PATRONES_LS_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (_) { return null; }
    }

    function _guardarPatrones(data) {
      try { localStorage.setItem(_PATRONES_LS_KEY, JSON.stringify(data)); } catch (_) {}
    }

    // Navegación primaria: 4 grupos alcanzables con el pulgar. Cada grupo agrupa una o
    // más de las secciones existentes (no se elimina ninguna); los análisis avanzados
    // viven en una sub-vista "Más" con BackButton nativo de Telegram.
    // «Análisis» es un grupo propio (antes una sub-vista escondida tras un chip de
    // Resumen). Su lista de secciones es el MISMO array ADVANCED al que edge.js y
    // pico.js añaden las suyas, así que aparecen solas; ANALISIS_ORDER las ordena:
    // primero las que ayudan a decidir, luego rendimiento y al final herramientas.
    // ADVANCED sigue siendo el registro al que edge.js y pico.js añaden sus secciones.
    const ADVANCED = ["kelly", "capital", "patrones", "backtest", "compounding"];
    // INV-MINI-50: Análisis en 4 pestañas. Una pestaña compuesta muestra varias
    // secciones apiladas (cada una conserva su <div>, su render y sus gráficas).
    const COMPOSITE_TABS = { ventaja: ["clv", "politica"], fondos: ["capital", "kelly", "pico"], simulador: ["backtest", "compounding"] };
    const _PARTE_DE = {};
    Object.entries(COMPOSITE_TABS).forEach(([t, ps]) => ps.forEach(p => { _PARTE_DE[p] = t; }));
    const partsOf = id => COMPOSITE_TABS[id] || [id];
    // Secciones retiradas: Gestión vive en Historial y Mes dentro del Calendario.
    const SECTION_ALIAS = { gestion: "apuestas", mes: "calendario" };
    const NAV_GROUPS = [
      { id: "resumen",   icon: "home",    label: "Resumen",   sections: ["resumen", "semana"] },
      { id: "graficas",  icon: "chart",   label: "Gráficas",  sections: ["evolucion", "deportes", "tipos", "rolling", "temporal"] },
      { id: "historial", icon: "list",    label: "Historial", sections: ["apuestas", "calendario"] },
      { id: "analisis",  icon: "target",  label: "Análisis",  sections: ["ventaja", "fondos", "simulador", "patrones"] },
    ];
    function sectionsOf(g) { return g.sections; }
    const SECTION_LABELS = {
      resumen: "General", semana: "7 días",
      evolucion: "Evolución", deportes: "Deportes", tipos: "Tipos", rolling: "Tendencia", temporal: "Cuándo",
      apuestas: "Apuestas", calendario: "Calendario",
      ventaja: "Ventaja", fondos: "Capital", simulador: "Simulador", patrones: "Patrones",
    };
    let currentGroup = "resumen", _backReady = false;
    function groupOf(sectionId) {
      const t = _PARTE_DE[sectionId] || SECTION_ALIAS[sectionId] || sectionId;
      return NAV_GROUPS.find(g => g.sections.includes(t)) || null;
    }
    function haptic(kind) {
      try {
        const h = tg?.HapticFeedback; if (!h) return;
        if (kind === "select") h.selectionChanged();
        else if (kind === "success" || kind === "error" || kind === "warning") h.notificationOccurred(kind);
        else h.impactOccurred(kind || "light");
      } catch (_) {}
    }

    function esc(s) { return s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") }
    // «A vs B», o solo el nombre si no hay rival (props de un jugador). Sin escapar: lo escapa quien lo pinta.
    function partidoDe(a) { return [a.equipo1, a.equipo2].map(x => String(x || "").trim()).filter(Boolean).join(" vs ") || "?"; }
    // INV-MINI-43: todos los importes de /api/* vienen en UNIDADES (INV-XCUT-22). fmt*/fmtC*
    // muestran unidades ("12.5u"); fmtEq/eqLine, el equivalente en dinero al valor actual
    // de la unidad del canal (DATA.unidad.valor, que el owner fija en Ajustes).
    const _UNIDAD_DEF = { valor: 100, moneda: "$" };
    const unidad = () => (DATA && DATA.unidad && Number(DATA.unidad.valor) > 0) ? DATA.unidad : _UNIDAD_DEF;
    const _num2 = a => a.toLocaleString("es-MX", { maximumFractionDigits: 2 });
    const fmt = n => n == null ? "—" : `${Number(n) < 0 ? "−" : ""}${_num2(Math.abs(Number(n)))}u`;
    // Signo menos tipográfico (−), igual que en las unidades.
    const fmtp = n => n == null ? "—" : `${Number(n) < 0 ? "−" : ""}${Math.abs(Number(n)).toFixed(1)}%`;
    const fmts = n => n == null ? "—" : Number(n) >= 0 ? `+${fmt(n)}` : fmt(n);
    // Unidades compactas para el resumen inicial (hero + KPIs): 12.4u, 340u, 1.5ku.
    // El número exacto se conserva en el title (ver fmt).
    const fmtC = n => {
      if (n == null) return "—";
      const v = Number(n), a = Math.abs(v), s = v < 0 ? "−" : "";
      if (a < 100) return `${s}${_num2(+a.toFixed(2))}u`;  // INV-MINI-54: misma precisión que fmt
      if (a < 999.5) return `${s}${Math.round(a)}u`;
      if (a < 999500) { const k = a / 1e3; return `${s}${k < 10 ? +k.toFixed(1) : Math.round(k)} mil u`; }
      const m = a / 1e6; return `${s}${m < 10 ? +m.toFixed(2) : +m.toFixed(1)} M u`;
    };
    const fmtsC = n => n == null ? "—" : Number(n) >= 0 ? `+${fmtC(n)}` : fmtC(n);
    // Neto compacto para celdas del calendario (espacio mínimo): ±N.N (en u, sin sufijo).
    const fmtsCompact = n => {
      if (n == null) return "";
      const v = Number(n), s = v >= 0 ? "+" : "−", a = Math.abs(v);
      if (a >= 1000) return `${s}${(a / 1000).toFixed(a >= 10000 ? 0 : 1)}k`;
      return `${s}${a < 10 ? +a.toFixed(1) : Math.round(a)}`;
    };
    // Equivalente en dinero de n unidades: "≈ $1,240" / "≈ +$1,240".
    const fmtEq = (n, signo) => {
      if (n == null) return "";
      const u = unidad(), v = Number(n) * Number(u.valor), a = Math.round(Math.abs(v));
      const s = v < 0 ? "−" : (signo && v > 0 ? "+" : "");
      return `≈ ${s}${u.moneda}${a.toLocaleString("es-MX")}`;
    };
    // Línea pequeña bajo un hero/KPI con el equivalente en dinero.
    const eqLine = (n, signo) => n == null ? "" : `<div class="eq-line">${esc(fmtEq(n, signo))}</div>`;
    // INV-MINI-59: el cero no es ni ganada ni perdida, va en tiza.
    const signColor = n => Number(n) > 0 ? "green" : Number(n) < 0 ? "red" : "";
    // INV-MINI-54: un neto protagonista positivo va en tiza; solo el negativo lleva color.
    const netColor = n => Number(n) < 0 ? "red" : "";
    // «1 apuesta» / «3 apuestas». La usan también edge.js y pico.js.
    const _pl = (n, uno, varios) => `${n} ${Number(n) === 1 ? uno : varios}`;
    // INV-MINI-59: en el texto, «octubre de 2026» (los meses van en minúscula); en tablas, «oct 2026»;
    // en los ejes, «oct» con el año debajo solo en la primera barra y en cada enero (como record.html).
    const _MES_CORTO = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const _MES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    function mesLabel(m) { if (!m) return "—"; const [y, mo] = m.split("-"); return `${_MES_LARGO[parseInt(mo, 10) - 1] || mo} de ${y}`; }
    function mesCorto(m) { if (!m) return "—"; const [y, mo] = m.split("-"); return `${_MES_CORTO[parseInt(mo, 10) - 1] || mo} ${y}`; }
    function mesEje(m, i) { const [y, mo] = m.split("-"); const c = _MES_CORTO[parseInt(mo, 10) - 1] || mo; return i === 0 || mo === "01" ? [c, y] : c; }

    /* ── Fetch ── */
    let _ctrl = null;
    // Caché de /api/stats en sessionStorage (INV-MINI-04: localStorage prohibido,
    // sessionStorage permitido). Permite pintado instantáneo al reabrir sin re-consultar
    // en frío; siempre se refresca en segundo plano.
    // Sufijo _u: una caché de antes de las unidades (importes en $) no debe pintarse como u.
    // Sufijo _c<canal> (INV-MINI-29): cada canal es una BD distinta; sin él, abrir ?c=2
    // en la misma pestaña pintaba primero los datos del canal 1 bajo el título del 2.
    const _STATS_CACHE_KEY = "betstats_stats_cache_u_c" + (CANALES[_canalKey] ? _canalKey : "1");
    function _loadStatsCache() {
      try { const raw = sessionStorage.getItem(_STATS_CACHE_KEY); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
    }
    function _saveStatsCache(json) {
      try { sessionStorage.setItem(_STATS_CACHE_KEY, JSON.stringify(json)); } catch (_) {}
    }
    function _applyStats(json) {
      DATA = json;
      mesesDisponibles = DATA.grafica_meses.map(m => m.mes);
      if (!mesActual || !mesesDisponibles.includes(mesActual)) mesActual = mesesDisponibles[mesesDisponibles.length - 1] || null;
      renderApp();
    }
    // Header con avatar + saludo. Soporta Telegram WebApp y sesión web (Login Widget).
    function _headerHTML(opts) {
      const u = (tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null) || _webSession?.user || null;
      const name = u && u.first_name ? String(u.first_name).trim() : "";
      const hi = name ? `Hola, ${esc(name)}` : "Hola";
      const refresh = opts && opts.refresh
        ? `<button class="refresh-btn refresh-round" data-action="recargar" aria-label="Recargar" title="Recargar">${ico("refresh", "ico-sm")}</button>`
        : "";
      const logoutBtn = (!tg && _webSession)
        ? `<button class="logout-btn" data-action="logout">${ico("logout", "ico-sm")}Salir</button>`
        : "";
      const sync = opts && opts.refresh ? `<span class="sync" id="syncLabel" aria-live="polite">${esc(_syncTexto())}</span>` : "";
      // Marcador de transmisión (INV-MINI-51): nombre en tiza, récord en amarillo y canal.
      // El récord es el de DATA.resumen (bot); sin datos aún, el marcador va sin cifra.
      const r = (typeof DATA !== "undefined" && DATA && DATA.resumen) ? DATA.resumen : null;
      const score = r ? `<span class="bug-score" title="Ganadas–perdidas">${r.wins}–${r.losses}</span>` : "";
      return `<header class="header"><div class="header-inner"><div class="bug"><h1 class="bug-name">Betting Stats</h1>${score}<span class="bug-canal">${esc(CANAL.label)}</span></div><div class="header-actions">${logoutBtn}${refresh}</div></div><div class="header-sub"><span class="hi">${hi}</span>${sync}</div></header>`;
    }
    function _renderSkeleton() {
      document.getElementById("app").innerHTML = `
    ${_headerHTML({ refresh: false })}
    <div class="content">
      <div class="skeleton" style="height:52px;border-radius:999px;margin:4px 0 18px"></div>
      <div class="skeleton sk-hero" style="height:300px"></div>
      <div class="skeleton" style="height:46px;border-radius:999px;margin-bottom:24px"></div>
      <div class="skeleton" style="height:220px"></div>
    </div>`;
    }
    // Error de carga con su causa, para no decir «Sin conexión» ante un 403 o un 500.
    // kind: "auth" (sin acceso o sesión caducada: reintentar no sirve) | "net" | "server".
    function _loadError(kind, text) { const e = new Error(text); e.kind = kind; return e; }
    function _statsHttpError(status) {
      if (status === 401) {
        return tg?.initData
          ? _loadError("auth", "La sesión de Telegram caducó. Cierra la mini-app y vuelve a abrirla.")
          : _loadError("auth", "Tu sesión caducó. Vuelve a entrar.");
      }
      if (status === 403) return _loadError("auth", "Tu cuenta de Telegram no tiene acceso a este canal. Pídele acceso a quien te compartió el bot.");
      if (status >= 500) return _loadError("server", `El servidor no respondió bien (error ${status}). Reintenta en unos segundos.`);
      return _loadError("server", `El servidor rechazó la petición (error ${status}).`);
    }
    function _showStaleBanner(err) {
      const cont = document.querySelector(".content");
      if (!cont) return;
      document.getElementById("staleBanner")?.remove();
      const kind = err?.kind || "net";
      const b = document.createElement("div");
      b.id = "staleBanner";
      b.className = "stale-banner";
      b.setAttribute("role", "status");
      const lead = kind === "net" ? "Sin conexión" : kind === "auth" ? "Sin acceso" : "El servidor no respondió";
      const tail = kind === "auth" ? esc(err.message) : "Mostrando los últimos datos guardados.";
      const btn = kind === "auth" ? "" : `<button data-action="recargar">Reintentar</button>`;
      b.innerHTML = `<span><strong>${lead}.</strong> ${tail}</span>${btn}`;
      cont.insertBefore(b, cont.firstChild);
    }
    async function cargarDatos() {
      if (!_isAuthed()) {
        showLoginScreen();
        return;
      }
      // 1) Pintado instantáneo desde caché de sesión (o skeleton si es carga en frío).
      const cached = _loadStatsCache();
      const paintedFromCache = !!(cached && cached.resumen && Array.isArray(cached.apuestas));
      // Si ya hay una vista (recarga en segundo plano) no se repinta la caché: es lo
      // que ya está en pantalla y repintar movería el scroll.
      const hayVista = !!DATA;
      if (!hayVista) { if (paintedFromCache) _applyStats(cached); else _renderSkeleton(); }
      // 2) Refresco fresco desde la API en segundo plano.
      if (_ctrl) _ctrl.abort();
      _ctrl = new AbortController();
      const timeout = setTimeout(() => _ctrl.abort(), 12000);
      try {
        const res = await fetchRetry503(`${API_URL}/api/stats`, { headers: apiHeaders(), signal: _ctrl.signal });
        if (res.status === 401 && !tg?.initData) {
          // Sesión web expirada o invalidada (p.ej. redeploy del servidor).
          _webSession = null;
          _clearSession();
          showLoginScreen();
          return;
        }
        if (!res.ok) throw _statsHttpError(res.status);
        const raw = await res.text();
        let json;
        try { json = JSON.parse(raw); } catch (_) { throw _loadError("server", "El servidor devolvió una respuesta que no se pudo leer."); }
        if (!json.resumen || !Array.isArray(json.apuestas)) throw _loadError("server", "El servidor devolvió datos incompletos.");
        _saveStatsCache(json);
        _lastSync = Date.now();
        document.getElementById("staleBanner")?.remove();
        // Evita re-render (parpadeo/reset de scroll) si nada cambió respecto a la caché.
        // Compara el texto recibido con el de la caché (una sola serialización, la de la caché).
        if (!paintedFromCache || raw !== JSON.stringify(cached)) _applyStats(json);
        else _updateSyncLabel();
      } catch (e) {
        const err = e.name === "AbortError"
          ? _loadError("net", "El servidor tardó más de 12 s en responder. Revisa tu conexión y reintenta.")
          : e.kind ? e : _loadError("net", "No se pudo conectar con el servidor. Revisa tu conexión y reintenta.");
        if (paintedFromCache || hayVista) {
          _showStaleBanner(err);   // ya hay datos en pantalla: avisar sin romper la vista
        } else {
          const titulo = err.kind === "auth" ? "No tienes acceso a este canal" : "No pudimos cargar tus datos";
          // Sin acceso no hay nada que reintentar: se ofrece la salida (cerrar en Telegram, otra cuenta en web).
          const retry = err.kind !== "auth" ? `<button class="retry-btn" data-action="recargar">${ico("refresh", "ico-sm")}Reintentar</button>`
            : tg?.initData ? `<button class="retry-btn" data-action="cerrar-app">Cerrar</button>`
            : `<button class="retry-btn" data-action="logout">Entrar con otra cuenta</button>`;
          document.getElementById("app").innerHTML = `<div class="error-page"><div class="error-box" role="alert"><p>${titulo}</p><small>${esc(err.message)}</small>${retry}</div></div>`;
        }
      } finally { clearTimeout(timeout); _setRefreshing(false); }
    }

    /* ── Analytics helpers (client-side) ── */
    function normalizaTipo(raw) {
      const t = (raw || "").toLowerCase().trim();
      if (!t) return "Otro";
      // Combinada mismo partido — bet-builder "Win + O2.5", "ML & O1.5 Goals", "or Draw & O1.5",
      // "Win + BTTS", "to Win and U3.5". Mismo orden que analytics.py (_RE_COMBINADA antes
      // que _RE_PARLAY, INV-BIZ-55). "Brighton & Hove" no casa: tras el & va un mercado.
      if (/\bcombinad|bet builder|\+\s*(o|u)\d|\bgana\b\s*\+|[&+]\s*(o|u)\d|[&+]\s*(over|under|total|btts|both teams|ambos|m[aá]s de|menos de)|\band\s+(o|u)\d|\band\s+(over|under)\b/.test(t)) return "Combinada";
      // Parlay: puede contener "winner", "over", etc. en sus picks
      if (/parlay|combo|acumulad|multi.?bet|\bsgp\b|same.?game/.test(t)) return "Parlay";
      // Futuro / Outright
      if (/\boutright\b|futures?|to win the|championship|tournament winner|season (wins?|points?|goals?)|\bawards?\b|mvp|heisman|ballon/.test(t)) return "Futuro";
      // Córners / Tarjetas — mercados secundarios: categoría propia ANTES de Moneyline/Handicap/Total O/U
      // (gemelo de analytics.py _RE_CORNERS/_RE_TARJETAS, INV-BIZ-21 / INV-XCUT-02).
      if (/\bcorners?\b|córner|saques? de esquina|tiros? de esquina/.test(t)) return "Córners";
      if (/\bcards?\b|tarjeta|booking|amonestac/.test(t)) return "Tarjetas";
      // Mercados de evento con palabras de Moneyline/Total ("to win both halves", "Aces ML",
      // "Shots - Total Over"): Props ANTES de Moneyline (gemelo de _RE_PROPS_ESPECIAL).
      if (/both halves|ambas mitades|\baces?\b|\bshots?\b|penalt(y|ies) awarded|penalti/.test(t)) return "Props";
      // Doble oportunidad — va ANTES de Moneyline: "Double Chance - Home/Draw" no debe
      // caer en Moneyline por el sufijo home/draw (gemelo de analytics.py _RE_DOBLE_OPORTUNIDAD).
      // Incluye fraseo "Team Win or Draw" / "Team or Draw" (equivalente a X2/1X en texto libre).
      if (/double chance|doble oportunidad|home\/draw|draw\/away|home\/away|\bor draw\b|draw or \w|gana o empata|empata o gana|\bo empata\b/.test(t)) return "Doble oportunidad";
      // Moneyline / Ganador — DNB, to qualify, W1/W2, fight/race winner, MMA
      if (/moneyline|\b1x2\b|\bml\b|ganador|team wins?|\bw[12]\b|\bwinner\b|to win\b|match result|draw no bet|\bdnb\b|to qualify|fight winner|race winner|series winner|method of victory|\bko\b|\btko\b|decision win|round betting|will win|half.?time\s*\/\s*full.?time|\bht\s*[\/-]\s*ft\b|descanso\s*\/\s*final|\bgana\b(?!.*(sin recibir|porter[ií]a|valla invicta))|^(empate|draw)$|\bclasifica(n|r)?\b|\bpasa de ronda/.test(t)) return "Moneyline";
      // "Asian Total Over 2.75" es un total, no un hándicap (gemelo de _RE_TOTAL_ASIATICO).
      if (/asian (handicap\s*-\s*)?total/.test(t)) return "Total O/U";
      // Handicap — puck line (NHL), run line (MLB), point spread, AH
      if (/handicap|hcp|\bspread\b|\basian\b|puck line|run line|point spread|european handicap|\beh\b|alt(ernate)? spread|\S\s[+-]\d+(\.\d+)?$|[+-]\d+(\.\d+)?\s*(games?|sets?|juegos?|maps?|mapas?|frames?|goals?|goles|points?|puntos|runs?|carreras)\b/.test(t)) return "Handicap";
      // BTTS
      if (/ambos|btts|both teams to score|\bgg\b|no goal/.test(t)) return "BTTS";
      // Marcador exacto
      if (/correct score|marcador exacto|resultado exacto|exact score|(^|\s)[0-3]-[0-3](\s*(in )?sets?)?$/.test(t)) return "Marcador exacto";
      // Props — va ANTES de Total O/U: "Player Points Over 25.5" debe ser Prop, no Total O/U.
      // Incluye "Win to Nil"/clean sheet y "shots on target" (gemelo de analytics.py _RE_PROPS).
      if (/\bplayer\b|\bprop\b|anytime (scorer|td|goal|basket|touchd)|first (goal|scorer|td|basket|pitch|serve|touchd)|last (goal|scorer|td|touchd)|to score\b|rushing yards|receiving yards|passing yards|\bassists?\b|\brebounds?\b|strikeouts?\b|home run|top (batsman|bowler|scorer)|fall of wicket|wickets?\b|century\b|win to nil|to nil\b|clean sheet|porter[ií]a a (0|cero)|valla invicta|sin recibir gol|shots? on target|shots? (over|under)?\s*\d|both halves|ambas mitades|\baces?\b|next goal|next team to score|pr[oó]ximo gol|\b(1st|2nd|3rd|[4-9]th|first|second|third) goal\b/.test(t)) return "Props";
      // Total O/U — \b evita "overtime", "overview", etc.
      if (/\bover\b|\bunder\b|\btotal\b|\bo\/u\b|más de|menos de|alt(ernate)? total|\bgames? o\/?u\b|\bsets? o\/?u\b|\bruns? o\/?u\b|half total|1st half total|q[1-4] total/.test(t)) return "Total O/U"; return "Otro";
    }
    /* Categoría de una apuesta (texto + patas): un "Parlay" con todas las patas del mismo
       partido es una Combinada. Gemelo de analytics.tipo_de_row (INV-BIZ-55). */
    function legsMismoPartido(legs) {
      if (!Array.isArray(legs) || legs.length < 2) return false;
      const partidos = new Set();
      for (const l of legs) {
        if (!l || typeof l !== "object") return false;
        const e = [l.equipo1, l.equipo2].map(x => String(x || "").trim().toLowerCase()).filter(Boolean);
        if (e.length) partidos.add(e.sort().join("|"));
      }
      return partidos.size === 1;
    }
    function tipoDe(a) {
      const cat = normalizaTipo(a?.tipo);
      return cat === "Parlay" && legsMismoPartido(a?.legs) ? "Combinada" : cat;
    }

    /* Apuestas resueltas (win/loss) en orden cronológico real: mismo criterio que
       usa el backend para "racha"/gráficas (fecha_partido, con row_id de desempate
       para picks del mismo día). Base compartida de Recent Form, Cumulative Profit,
       Momentum y Wager Log — evita recalcular el orden en cada widget. */
    function apuestasOrdenadas() {
      return DATA.apuestas
        .filter(a => a.status === "win" || a.status === "loss")
        .slice()
        .sort((a, b) => {
          const fa = a.fecha_partido || a.fecha || "", fb = b.fecha_partido || b.fecha || "";
          if (fa !== fb) return fa < fb ? -1 : 1;
          return (a.row_id || 0) - (b.row_id || 0);
        });
    }

    // Neto (P/L) de una apuesta. OJO: `a.ganancia` en una ganada es el COBRO bruto
    // (stake incluido) y en una perdida es −stake; sumarlo tal cual inflaba cada
    // acierto en su stake (FIX-NETO-MINI). void/pendiente → 0.
    function netoDe(a) {
      if (a.status === "win") return (a.ganancia || a.monto || 0) - (a.monto || 0);
      if (a.status === "loss") return -(a.monto || 0);
      return 0;
    }

    // Agrupa apuestasOrdenadas() por semana ISO (año-Www) sumando neto — vista
    // "Semanal" del chart Monthly P/L (B6). Usa fecha_partido (fallback fecha).
    function calcSemanal() {
      const buckets = {}, orden = [];
      for (const a of apuestasOrdenadas()) {
        const f = (a.fecha_partido || a.fecha || "").slice(0, 10);
        if (f.length !== 10) continue;
        const d = new Date(f + "T12:00:00Z");
        if (isNaN(d)) continue;
        const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
        const dayNum = (tmp.getUTCDay() + 6) % 7; // 0=Lun
        tmp.setUTCDate(tmp.getUTCDate() - dayNum + 3); // jueves de esa semana ISO
        const firstThu = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 4));
        const week = 1 + Math.round(((tmp - firstThu) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
        const key = `${tmp.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
        if (!(key in buckets)) { buckets[key] = 0; orden.push(key); }
        buckets[key] += netoDe(a);
      }
      return orden.sort().map(k => ({ periodo: k, neto: +buckets[k].toFixed(2) }));
    }

    // Recent Form (L5/L10, paridad con el tracker de referencia): record + neto
    // de las últimas `n` apuestas resueltas en orden cronológico.
    function calcRecentForm(n) {
      const ord = apuestasOrdenadas();
      const ult = ord.slice(-n);
      const wins = ult.filter(a => a.status === "win").length;
      const losses = ult.length - wins;
      const neto = ult.reduce((s, a) => s + netoDe(a), 0);
      return { wins, losses, neto, n: ult.length };
    }

    // Momentum: qué pasa en el pick SIGUIENTE a exactamente N resultados seguidos
    // del mismo tipo (streakType: "win"/"loss"). Recorre en orden cronológico
    // llevando la racha corriente; cada vez que la racha PREVIA al pick actual
    // coincide con streakLen/streakType, ese pick entra en la muestra.
    function calcMomentum(streakLen, streakType) {
      const ord = apuestasOrdenadas();
      let racha = 0, tipoRacha = "";
      const picks = [];
      for (const a of ord) {
        if (racha === streakLen && tipoRacha === streakType) picks.push(a);
        if (a.status === tipoRacha) racha++; else { tipoRacha = a.status; racha = 1; }
      }
      const wins = picks.filter(p => p.status === "win").length;
      const losses = picks.length - wins;
      const neto = picks.reduce((s, p) => s + netoDe(p), 0);
      return { wins, losses, neto, n: picks.length, picks };
    }

    function renderMomentum() {
      const r = DATA.resumen;
      const m = calcMomentum(momentumN, momentumTipo);
      const wr = m.n > 0 ? (m.wins / m.n * 100) : 0;
      const opcionesN = [1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === momentumN ? "selected" : ""}>${n}</option>`).join("");
      const uno = momentumN === 1;
      return `<div class="card">
      <div class="card-head"><div class="card-title" role="heading" aria-level="3">Rachas</div>${r.racha >= 2 ? `<span class="card-meta">ahora: ${r.racha} ${r.tipo_racha === "win" ? "ganadas" : "perdidas"} seguidas</span>` : ""}</div>
      <div class="momentum-controls">
        <span>Apuesta siguiente a</span>
        <select data-momentum-n aria-label="Número de resultados seguidos">${opcionesN}</select>
        <select data-momentum-tipo aria-label="Tipo de resultado">
          <option value="win" ${momentumTipo === "win" ? "selected" : ""}>${uno ? "victoria" : "victorias"}</option>
          <option value="loss" ${momentumTipo === "loss" ? "selected" : ""}>${uno ? "derrota" : "derrotas"}</option>
        </select>
        <span id="momSeg">${uno ? "" : "seguidas"}</span>
      </div>
      <div id="momentumResult">${renderMomentumResult(m, wr)}</div>
    </div>`;
    }
    function renderMomentumResult(m, wr) {
      if (!m.n) return `<div class="empty">No hay suficientes datos para esta racha.</div>`;
      return `<div class="kpi-row three">
      <div class="kpi"><div class="kpi-label">Récord</div><div class="kpi-value">${m.wins}–${m.losses}</div></div>
      <div class="kpi"><div class="kpi-label">% acierto</div><div class="kpi-value">${wr.toFixed(1)}%</div></div>
      <div class="kpi"><div class="kpi-label">Neto</div><div class="kpi-value ${netColor(m.neto)}">${fmts(m.neto)}</div></div>
    </div>
    <div class="card-meta" style="margin:10px 0 12px">Pasó ${m.n} ${m.n === 1 ? "vez" : "veces"}; las cifras son de la apuesta que vino después</div>
    <button class="link-btn" data-action="momentum-filtrar">Ver estos picks en el historial${ico("chevR", "ico-sm")}</button>`;
    }
    function actualizarMomentum() {
      const box = document.getElementById("momentumResult");
      if (!box) return;
      const m = calcMomentum(momentumN, momentumTipo);
      const wr = m.n > 0 ? (m.wins / m.n * 100) : 0;
      box.innerHTML = renderMomentumResult(m, wr);
      const uno = momentumN === 1, sel = document.querySelector("[data-momentum-tipo]");
      if (sel) { sel.options[0].text = uno ? "victoria" : "victorias"; sel.options[1].text = uno ? "derrota" : "derrotas"; }
      const seg = document.getElementById("momSeg"); if (seg) seg.textContent = uno ? "" : "seguidas";
    }

    // INV-MINI-56: por debajo de 10 apuestas resueltas, un «mejor» o un ROI se avisa como muestra pequeña.
    const MUESTRA_MIN = 10;
    function calcRoiPorTipo() {
      const bucket = {};
      DATA.apuestas.filter(a => a.status === "win" || a.status === "loss").forEach(a => {
        const t = tipoDe(a);
        if (!bucket[t]) bucket[t] = { w: 0, l: 0, apo: 0, gan: 0, cuotas: [] };
        const b = bucket[t];
        b.apo += a.monto || 0;
        if (parseFloat(a.cuota) > 1.01) b.cuotas.push(parseFloat(a.cuota));
        if (a.status === "win") { b.w++; b.gan += a.ganancia || a.monto || 0; }
        else b.l++;
      });
      return Object.entries(bucket)
        .filter(([, b]) => b.w + b.l >= 1)
        .map(([tipo, b]) => {
          const total = b.w + b.l, neto = b.gan - b.apo;
          return { tipo, wins: b.w, losses: b.l, apo: b.apo, neto, roi: b.apo > 0 ? neto / b.apo * 100 : 0, wr: total > 0 ? b.w / total * 100 : 0, cuotaMedia: b.cuotas.length > 0 ? b.cuotas.reduce((a, c) => a + c, 0) / b.cuotas.length : 0 };
        })
        .sort((a, b) => b.roi - a.roi);
    }

    /* ── Helper: convierte un Date UTC a sus componentes en hora CDMX ── */
    const _mxFmt = (() => { try { return new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", weekday: "short", hour: "numeric", hour12: false }); } catch (e) { return null; } })();
    function toMXParts(dt) {
      try {
        const parts = (_mxFmt || new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Mexico_City",
          weekday: "short",       // "Mon", "Tue"…
          hour: "numeric",
          hour12: false
        })).formatToParts(dt);
        const get = t => parts.find(p => p.type === t)?.value ?? "0";
        const WEEK_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return {
          dow: WEEK_SHORT.indexOf(get("weekday")),   // 0=Dom … 6=Sáb
          hour: parseInt(get("hour"), 10)              // 0-23
        };
      } catch (e) {
        // Fallback: UTC-6 fijo (funciona sin soporte de Intl avanzado)
        const local = new Date(dt.getTime() - 6 * 3600000);
        return { dow: local.getUTCDay(), hour: local.getUTCHours() };
      }
    }

    function calcTemporal() {
      const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
      const FRANJAS = ["00-06", "06-10", "10-14", "14-18", "18-22", "22-00"];
      const db = {}, hb = {};
      DIAS.forEach(d => { db[d] = { w: 0, l: 0, apo: 0, gan: 0 } });
      FRANJAS.forEach(f => { hb[f] = { w: 0, l: 0, apo: 0, gan: 0 } });

      DATA.apuestas.filter(a => (a.status === "win" || a.status === "loss") && (a.fecha_partido || a.fecha)).forEach(a => {

        // ── DÍA DE SEMANA: usa fecha del EVENTO (no de registro) ──
        const fechaEvento = a.fecha_partido
          ? new Date(a.fecha_partido + "T12:00:00")   // mediodía local, sin desplazamiento UTC
          : new Date(a.fecha.replace(" ", "T") + "Z");
        if (isNaN(fechaEvento)) return;

        const dowEvento = fechaEvento.getDay();         // 0=Dom … 6=Sáb
        const diaIdx = dowEvento === 0 ? 6 : dowEvento - 1;
        const dia = DIAS[diaIdx];

        db[dia].apo += a.monto || 0;
        if (a.status === "win") { db[dia].w++; db[dia].gan += a.ganancia || a.monto || 0; }
        else db[dia].l++;

        // ── FRANJA HORARIA: usa fecha/hora de REGISTRO ──
        const horaSrc = a.fecha_publicacion;
        if (horaSrc) {
          // La API ya entrega "YYYY-MM-DD HH:MM" en hora CDMX: se lee la hora tal cual.
          const hour = parseInt(String(horaSrc).slice(11, 13), 10);
          if (!isNaN(hour)) {
            const franja = hour < 6 ? "00-06" : hour < 10 ? "06-10" : hour < 14 ? "10-14" :
              hour < 18 ? "14-18" : hour < 22 ? "18-22" : "22-00";
            hb[franja].apo += a.monto || 0;
            if (a.status === "win") { hb[franja].w++; hb[franja].gan += a.ganancia || a.monto || 0; }
            else hb[franja].l++;
          }
        }
      });

      const toStats = (label, b) => {
        const total = b.w + b.l, neto = b.gan - b.apo;
        return {
          label, wins: b.w, losses: b.l, neto, roi: b.apo > 0 ? neto / b.apo * 100 : 0,
          wr: total > 0 ? b.w / total * 100 : 0, total
        };
      };
      // Rango real de publicación sobre TODO el historial (incluye pendientes), en minutos del día.
      let minM = null, maxM = null;
      DATA.apuestas.forEach(a => {
        const s = String(a.fecha_publicacion || "");
        const h = parseInt(s.slice(11, 13), 10), m = parseInt(s.slice(14, 16), 10);
        if (isNaN(h) || isNaN(m)) return;
        const t = h * 60 + m;
        if (minM === null || t < minM) minM = t;
        if (maxM === null || t > maxM) maxM = t;
      });
      const fmtHM = t => t === null ? null : String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
      return {
        porDia: DIAS.map(d => toStats(d, db[d])).filter(x => x.total > 0),
        porHora: FRANJAS.map(f => toStats(f, hb[f])).filter(x => x.total > 0),
        horaMin: fmtHM(minM), horaMax: fmtHM(maxM)
      };
    }

    function calcRolling(ventana = 20) {
      // Orden cronológico (fecha_partido, row_id) — igual que rolling_roi del backend.
      const res = apuestasOrdenadas();
      if (res.length < ventana) return [];
      const points = [];
      let netoAcum = 0;
      for (let i = 0; i < res.length; i++) {
        const a = res[i];
        if (a.status === "win") netoAcum += (a.ganancia || a.monto || 0) - (a.monto || 0);
        else netoAcum -= a.monto || 0;
        if (i < ventana - 1) continue;
        const win = res.slice(i - ventana + 1, i + 1);
        const w = win.filter(x => x.status === "win").length;
        const apo = win.reduce((s, x) => s + (x.monto || 0), 0);
        const gan = win.reduce((s, x) => x.status === "win" ? s + (x.ganancia || x.monto || 0) : s, 0);
        const roi = apo > 0 ? (gan - apo) / apo * 100 : 0;
        points.push({ i, roi, wr: w / ventana * 100, netoAcum, netoVentana: gan - apo });
      }
      return points;
    }

    function calcKelly() {
      const res = DATA.apuestas.filter(a => a.status === "win" || a.status === "loss");
      if (res.length < 10) return null;
      const p = res.filter(a => a.status === "win").length / res.length;
      const cuotas = res.map(a => parseFloat(a.cuota)).filter(c => c > 1.01);  // solo bets resueltas
      if (!cuotas.length) return null;
      const b = cuotas.reduce((s, c) => s + c, 0) / cuotas.length - 1;
      if (b <= 0) return null;
      // EV = yield real por unidad (win → cuota−1, loss → −1), no p·b̄ − (1−p): la
      // cuota media ignora a qué cuota se gana y a cuál se pierde (gemelo de
      // analytics.ventaja_desde_apuestas, FIX-VENTAJA-CUOTA-MEDIA).
      const val = res.map(a => [a.status === "win", parseFloat(a.cuota)]).filter(([, c]) => c > 1.01);
      const ev = val.reduce((s, [w, c]) => s + (w ? c - 1 : -1), 0) / val.length;
      const f = Math.max(0, Math.min(ev / b, 0.25));
      return { f, fMedio: f / 2, fCuarto: f / 4, p: p * 100, cuotaMedia: b + 1, ev };
    }

    const _RENDER_FNS = {
      resumen: () => renderResumen(),
      semana: () => renderSemana(),
      deportes: () => renderDeportes(),
      tipos: () => renderTipos(),
      temporal: () => renderTemporal(),
      rolling: () => renderRolling(),
      kelly: () => renderKelly(),
      patrones: () => renderPatrones(),
      capital: () => renderCapital(),
      backtest: () => renderBacktest(),
      compounding: () => renderCompounding(),
      evolucion: () => renderEvolucion(),
      apuestas: () => renderApuestas(),
      calendario: () => renderCalendario(),
      // clv / politica: registrados por assets/edge.js (INV-XCUT-16/17), que se
      // carga después y añade sus propias entradas a este objeto y a ADVANCED.
    };

    /* ── Render App ── */
    function renderApp() {
      _renderedSections.clear();
      document.getElementById("app").innerHTML = `
    ${_headerHTML({ refresh: true })}
    <div class="content">
      <div id="subNav" class="sub-nav" style="display:none"></div>
      <div id="resumen"  class="section"></div>
      <div id="semana"   class="section"></div>
      <div id="evolucion" class="section"></div>
      <div id="deportes" class="section"></div>
      <div id="tipos"    class="section"></div>
      <div id="temporal" class="section"></div>
      <div id="rolling"  class="section"></div>
      <div id="clv"      class="section"></div>
      <div id="politica" class="section"></div>
      <div id="capital"  class="section"></div>
      <div id="kelly"    class="section"></div>
      <div id="pico"     class="section"></div>
      <div id="backtest" class="section"></div>
      <div id="compounding" class="section"></div>
      <div id="patrones" class="section"></div>
      <div id="apuestas" class="section"></div>
      <div id="calendario" class="section"></div>
    </div>`;
      const nav = document.getElementById("bottomNav");
      nav.style.display = "flex";
      // Sidebar logo — visible solo en desktop (≥768px) vía CSS
      // En escritorio la cabecera móvil se oculta: el canal activo va en el logo lateral
      // para no confundir estadísticas de canales independientes (INV-MINI-29).
      const _canalTxt = CANAL !== CANALES["1"] ? `<span class="sidebar-logo-canal">${esc(CANAL.label)}</span>` : "";
      const _sidebarLogo = `<div class="sidebar-logo"><div class="sidebar-logo-icon">${ico("logo")}</div><div class="sidebar-logo-text">Betting Stats${_canalTxt}</div></div>`;
      const _atajos = `<p class="nav-atajos" aria-hidden="true"><kbd>N</kbd> nueva apuesta<br><kbd>/</kbd> buscar</p>`;
      nav.innerHTML = _sidebarLogo + NAV_GROUPS.map(n => `<button class="nav-item" data-group="${n.id}"><span class="nav-icon">${ico(n.icon)}</span><span class="nav-label">${n.label}</span></button>`).join("") + _atajos;
      // BackButton nativo: vuelve de la sub-vista "Más análisis" a Resumen.
      // BackButton nativo: solo cierra la hoja abierta (alta/edición, unidad).
      if (tg?.BackButton && !_backReady) { tg.BackButton.onClick(() => requestCloseModal()); _backReady = true; }
      const saved = tabActual;
      setTimeout(() => showTab(saved), 0);
    }

    /* ── Tab: Resumen ── */
    function renderResumen() {
      const r = DATA.resumen;
      const wr = ((r.winrate ?? 0)).toFixed(1);
      // Héroe (INV-MINI-44): el neto total es el protagonista, con su curva y las
      // métricas clave debajo. Mismas cifras que el antiguo hero-grid (INV-MINI-15/43).
      const s = DATA.stats_semana || null;
      const sNeto = s ? s.neto : null;
      const delta = sNeto == null ? "" : `<span class="delta ${sNeto >= 0 ? "up" : "down"}" title="${esc(fmts(sNeto))} · ${esc(fmtEq(sNeto, true))}">${ico(sNeto >= 0 ? "up" : "down")}${fmtsC(sNeto)} en 7 días</span>`;
      // INV-MINI-57: el récord ya va en el marcador de la cabecera; aquí, la cuota media de las resueltas.
      const _cuotasRes = DATA.apuestas.filter(a => (a.status === "win" || a.status === "loss") && parseFloat(a.cuota) > 1).map(a => parseFloat(a.cuota));
      const cuotaMedia = _cuotasRes.length ? _cuotasRes.reduce((s, c) => s + c, 0) / _cuotasRes.length : 0;
      const hero = `<h2 class="sr-only">Resumen</h2><section class="hero">
      <div class="hero-top"><span class="hero-eyebrow">Neto total</span></div>
      <div class="hero-amount ${netColor(r.neto)}" title="${fmts(r.neto)}">${fmtsC(r.neto)}</div>
      <div class="hero-subline"><span>${esc(fmtEq(r.neto, true))}</span>${delta}</div>
      ${heroSparkline()}
      <div class="hero-metrics">
        <div class="hero-metric"><div class="hero-metric-v ${signColor(r.roi)}">${(r.roi ?? 0) >= 0 ? "+" : ""}${fmtp(r.roi)}</div><div class="hero-metric-l">ROI</div></div>
        <div class="hero-metric"><div class="hero-metric-v">${wr}%</div><div class="hero-metric-l">% acierto${r.voids ? ` (sin contar ${_pl(r.voids, "nula", "nulas")})` : ""}</div></div>
        <div class="hero-metric"><div class="hero-metric-v">${cuotaMedia ? cuotaMedia.toFixed(2) : "—"}</div><div class="hero-metric-l">Cuota media</div></div>
      </div>
    </section>
    ${(r.wins + r.losses) > 0 && (r.wins + r.losses) < 30 ? `<p class="note-line">Todavía son pocas apuestas (${_pl(r.wins + r.losses, "resuelta", "resueltas")}): estos números pueden cambiar mucho en las próximas semanas.</p>` : ""}
    <div class="action-row">
      <button class="pill-btn primary" data-action="new-bet">${ico("plus", "ico-sm")}Nueva apuesta</button>
      <button class="pill-btn share-card-btn" data-action="share-card">${ico("share", "ico-sm")}Compartir</button>
    </div>`;
      const dinero = `<div class="card"><div class="card-title" role="heading" aria-level="3">Totales</div><div class="stat-list">
      <div class="stat-row"><span class="stat-row-l">Total apostado</span><span class="stat-row-v" title="${fmt(r.apostado)}">${fmtC(r.apostado)}${eqLine(r.apostado)}</span></div>
      <div class="stat-row"><span class="stat-row-l">Total cobrado</span><span class="stat-row-v" title="${fmt(r.ganado)}">${fmtC(r.ganado)}${eqLine(r.ganado)}</span></div>
      ${r.mejor_mes ? `<div class="stat-row"><span class="stat-row-l">Mejor mes · ${mesLabel(r.mejor_mes.mes)}</span><span class="stat-row-v ${signColor(r.mejor_mes.neto)}" title="${fmts(r.mejor_mes.neto)}">${fmtsC(r.mejor_mes.neto)}${eqLine(r.mejor_mes.neto, true)}</span></div>` : ""}
    </div></div>`;
      if (!DATA.apuestas.length) return `
    <div class="card empty-start">
      <div class="card-title" role="heading" aria-level="3">Aún no hay apuestas en este canal</div>
      <p>Las apuestas llegan solas cuando el bot recibe los picks del canal. También puedes registrar una a mano o desde la foto del ticket.</p>
      <button class="pill-btn primary" data-action="new-bet">${ico("plus", "ico-sm")}Registrar la primera</button>
    </div>`;
      // Trabajo diario arriba (¿cómo fue el último día? ¿qué queda por jugarse?);
      // las gráficas de evolución viven en Gráficas → Evolución.
      return `${typeof picoBanner === "function" ? picoBanner() : ""}${hero}
    <div class="dash-grid dash-trabajo">${renderUltimoDia()}${renderPendientes()}</div>
    <div class="dash-grid">${renderRecentForm()}${dinero}</div>`;
    }

    // Fecha de hoy en México (YYYY-MM-DD) y desplazamientos de días sobre ese texto.
    const _mxDia = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }); } catch (_) { return null; } })();
    function _hoyMx() { return _mxDia ? _mxDia.format(new Date()) : new Date().toISOString().slice(0, 10); }
    function _sumaDias(iso, n) { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
    const _diaDe = a => String(a.fecha_partido || a.fecha || "").slice(0, 10);
    // Formato único de fecha en la app: «4 dic» (año solo si no es el actual).
    function _fechaLarga(iso) {
      if (!/^\d{4}-\d{2}-\d{2}/.test(String(iso || ""))) return iso ? String(iso) : "";
      const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
      const mes = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][m - 1];
      return `${d} ${mes}${y !== Number(_hoyMx().slice(0, 4)) ? " " + y : ""}`;
    }

    /* «Ayer» (o el último día con resultados): W–L, neto y las apuestas de ese día. */
    function renderUltimoDia() {
      const hoy = _hoyMx(), ayer = _sumaDias(hoy, -1);
      const resueltas = DATA.apuestas.filter(a => (a.status === "win" || a.status === "loss" || a.status === "void") && _diaDe(a) && _diaDe(a) <= hoy);
      if (!resueltas.length) return "";
      const dia = resueltas.reduce((m, a) => _diaDe(a) > m ? _diaDe(a) : m, "");
      const delDia = resueltas.filter(a => _diaDe(a) === dia);
      const w = delDia.filter(a => a.status === "win").length, l = delDia.filter(a => a.status === "loss").length;
      const neto = delDia.reduce((s, a) => s + netoDe(a), 0);
      const titulo = dia === hoy ? "Hoy" : dia === ayer ? "Ayer" : `Último día liquidado · ${_fechaLarga(dia)}`;
      const lista = delDia.slice(0, 4).map(renderBetItem).join("");
      const mas = delDia.length > 4 ? `<button class="link-btn" data-goto-dia="${esc(dia)}">Ver las ${delDia.length} de ese día${ico("chevR", "ico-sm")}</button>` : "";
      return `<div class="card day-card">
      <div class="card-head"><div class="card-title" role="heading" aria-level="3">${titulo}</div><span class="card-meta">${w}–${l}</span></div>
      <div class="day-neto ${signColor(neto)}">${fmts(neto)}<span class="eq-inline">${esc(fmtEq(neto, true))}</span></div>
      ${lista}${mas}
    </div>`;
    }

    /* Pendientes: cuántas faltan por jugarse y las próximas 3. */
    function renderPendientes() {
      const pend = DATA.apuestas.filter(a => !["win", "loss", "void"].includes(a.status));
      if (!pend.length) return `<div class="card"><div class="card-head"><div class="card-title" role="heading" aria-level="3">Pendientes</div><span class="card-meta">0</span></div><div class="empty compact">No hay apuestas por jugarse.</div></div>`;
      const hoy = _hoyMx();
      const prox = [...pend].sort((a, b) => {
        const fa = _diaDe(a) || "9999", fb = _diaDe(b) || "9999";
        // Primero las de hoy en adelante (por fecha), luego las atrasadas sin liquidar.
        const ka = (fa < hoy ? "1" : "0") + fa, kb = (fb < hoy ? "1" : "0") + fb;
        return ka < kb ? -1 : ka > kb ? 1 : 0;
      });
      const atrasadas = pend.filter(a => _diaDe(a) && _diaDe(a) < hoy).length;
      // INV-MINI-58: «sin liquidar», no «en juego» (las vencidas ya se jugaron), y la cuenta baja
      // al marcar una mientras corre el deshacer.
      return `<div class="card">
      <div class="card-head"><div class="card-title" role="heading" aria-level="3">Pendientes</div><span class="card-meta" data-pend-meta>${_pendMetaTxt()}</span></div>
      ${atrasadas ? `<button class="link-btn note-link" data-action="ver-vencidas">${atrasadas === 1 ? "1 con fecha pasada sin liquidar: liquídala" : `${atrasadas} con fecha pasada sin liquidar: liquídalas en lote`}${ico("chevR", "ico-sm")}</button>` : ""}
      ${_leyendaHtml(prox.slice(0, 3), "status-legend-sm")}
      ${prox.slice(0, 3).map(renderBetItem).join("")}
      ${pend.length > 3 ? `<button class="link-btn" data-section="apuestas">Ver todas en Historial${ico("chevR", "ico-sm")}</button>` : ""}
    </div>`;
    }

    /* ── Tab: Evolución (Gráficas) — curvas del neto que antes llenaban Resumen ── */
    function renderEvolucion() {
      return `<h2 class="sr-only">Evolución</h2><div class="card"><div class="card-head"><div class="card-title" role="heading" aria-level="3">Ganancia acumulada</div><span class="card-meta">pick a pick</span></div>${chartPlaceholder("chartCumulative", "cumulative", true)}</div>
    <div class="card"><div class="card-title" role="heading" aria-level="3">Neto por periodo</div>
      <div class="range-sel" role="group" aria-label="Periodo">
        <button class="range-chip ${monthlyPLVista === "mensual" ? "active" : ""}" data-monthlypl-vista="mensual" aria-pressed="${monthlyPLVista === "mensual"}">Mensual</button>
        <button class="range-chip ${monthlyPLVista === "semanal" ? "active" : ""}" data-monthlypl-vista="semanal" aria-pressed="${monthlyPLVista === "semanal"}">Semanal</button>
      </div>
      ${chartPlaceholder("chartMonthlyPL", "monthlypl")}</div>
    <div class="card"><div class="card-title" role="heading" aria-level="3">Apostado frente a cobrado</div>${chartPlaceholder("chartMeses", "meses")}</div>
    ${renderMomentum()}`;
    }

    // Sparkline del héroe: neto acumulado pick a pick (mismo cálculo que la gráfica
    // "Ganancia acumulada"), en SVG inline sin librerías y coloreado por tema.
    function heroSparkline() {
      const ord = apuestasOrdenadas();
      if (ord.length < 2) return "";
      let acum = 0;
      const serie = [0].concat(ord.map(a => (acum += netoDe(a))));
      const paso = Math.max(1, Math.ceil(serie.length / 140));
      const pts = serie.filter((_, i) => i % paso === 0 || i === serie.length - 1);
      const min = Math.min(...pts), max = Math.max(...pts), rango = (max - min) || 1;
      const W = 300, H = 84, pad = 8;
      const xy = pts.map((v, i) => [i / (pts.length - 1) * W, pad + (1 - (v - min) / rango) * (H - pad * 2)]);
      const line = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
      const area = `${line}L${W},${H}L0,${H}Z`;
      const color = acum >= 0 ? "var(--text)" : "var(--loss)";
      const y0 = pad + (1 - (0 - min) / rango) * (H - pad * 2);
      const cero = (min < 0 && max > 0) ? `<line x1="0" x2="${W}" y1="${y0.toFixed(1)}" y2="${y0.toFixed(1)}" style="stroke:var(--text-3)" stroke-width="1" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" opacity=".6"/>` : "";
      return `<svg class="hero-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Evolución del neto acumulado">
        ${cero}<path d="${area}" style="fill:${color}" fill-opacity=".08"/>
        <path d="${line}" fill="none" style="stroke:${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </svg>`;
    }

    /* ── Recent Form (L5/L10) ── */
    function renderRecentForm() {
      const l5 = calcRecentForm(5), l10 = calcRecentForm(10);
      if (!l5.n) return "";
      const item = (f, label) => `<div>
        <div class="form-cell-l">${label}</div>
        <div class="form-cell-v">${f.wins}–${f.losses}</div>
        <div class="form-cell-s ${signColor(f.neto)}">${fmts(f.neto)}</div>
      </div>`;
      // INV-MINI-62: la racha actual es una línea aquí (antes, una caja con borde que repetía esto).
      const r = DATA.resumen || {};
      const racha = r.racha >= 2 ? `<p class="form-racha ${r.tipo_racha === "win" ? "green" : "red"}">Ahora: ${r.racha} ${r.tipo_racha === "win" ? "ganadas" : "perdidas"} seguidas</p>` : "";
      return `<div class="card"><div class="card-title" role="heading" aria-level="3">Forma reciente</div><div class="form-grid">${item(l5, "Últimas 5")}${item(l10, "Últimas 10")}</div>${racha}</div>`;
    }

    /* ── Tab: Semana ── */
    // INV-MINI-58: los 7 días con el criterio del bot (_resumen_semana_card): fecha y hora del
    // partido en hora de México (o la de registro si no hay), desde hace 7 días, futuras incluidas.
    function _enUltimos7(a) {
      let t = NaN;
      if (a.fecha_partido && /^\d{4}-\d{2}-\d{2}$/.test(String(a.fecha_partido).slice(0, 10))) {
        const h = /^\d{1,2}:\d{2}/.test(a.hora_partido || "") ? String(a.hora_partido).slice(0, 5).padStart(5, "0") : "00:00";
        t = Date.parse(`${String(a.fecha_partido).slice(0, 10)}T${h}:00-06:00`);
      } else if (a.fecha) {
        t = Date.parse(String(a.fecha).replace(" ", "T") + (String(a.fecha).length > 10 ? "Z" : "T00:00:00-06:00"));
      }
      return !isNaN(t) && t >= Date.now() - 7 * 24 * 3600 * 1000;
    }
    // INV-MINI-59: cifras y lista salen de DATA.stats_semana (el bot, INV-BIZ-61); el mismo dato
    // que el aviso «en 7 días» del Resumen. Solo si el bot es anterior (sin `ids`) se filtra aquí.
    function renderSemana() {
      const sb = DATA.stats_semana || null;
      const ids = sb && Array.isArray(sb.ids) ? new Set(sb.ids.map(String)) : null;
      const ap7 = ids ? DATA.apuestas.filter(a => ids.has(String(a.id))) : DATA.apuestas.filter(_enUltimos7);
      const s = sb ? { wins: sb.wins || 0, losses: sb.losses || 0, voids: sb.voids || 0, pending: sb.pending || 0, neto: sb.neto || 0, apostado: sb.apostado || 0, roi: sb.roi || 0 } : (() => {
        let apo = 0, gan = 0; const o = { wins: 0, losses: 0, voids: 0, pending: 0 };
        ap7.forEach(a => {
          if (a.status === "win") { o.wins++; apo += a.monto || 0; gan += a.ganancia || a.monto || 0; }
          else if (a.status === "loss") { o.losses++; apo += a.monto || 0; }
          else if (a.status === "void") o.voids++;
          else o.pending++;
        });
        o.neto = gan - apo; o.apostado = apo; o.roi = apo > 0 ? o.neto / apo * 100 : 0; return o;
      })();
      if (!ap7.length && !(s.wins + s.losses + s.voids + s.pending)) return `<h2 class="section-header">Últimos <span>7 días</span></h2><div class="empty">No hay apuestas de los últimos 7 días.</div>`;
      const res = s.wins + s.losses;
      const wr = res > 0 ? (s.wins / res * 100).toFixed(1) : "—";
      // INV-MINI-60: el mismo tablero que el mes (neto al frente y tiras), no tarjetas iguales.
      // La pestaña ya dice «7 días»: el rótulo queda solo para lectores de pantalla.
      return `<h2 class="sr-only">Últimos 7 días</h2>
    <div class="mes-board">
      <div class="mb-lead"><span class="mb-l">Neto de 7 días</span><span class="mb-v ${netColor(s.neto)}">${fmts(s.neto)}</span><span class="mb-sub">${esc(fmtEq(s.neto, true))}</span></div>
      <div class="mb-c"><span class="mb-cv"><span class="green">${s.wins}</span>–<span class="red">${s.losses}</span></span><span class="mb-cl">Récord</span></div>
      <div class="mb-c"><span class="mb-cv yellow">${s.pending}</span><span class="mb-cl">Pendientes${s.voids ? ` · ${_pl(s.voids, "nula", "nulas")}` : ""}</span></div>
      <div class="mb-c"><span class="mb-cv ${res ? signColor(s.roi) : ""}">${res ? `${s.roi > 0 ? "+" : ""}${fmtp(s.roi)}` : "—"}</span><span class="mb-cl">ROI${res && res < MUESTRA_MIN ? " · muestra pequeña" : ""}</span></div>
      <div class="mb-c"><span class="mb-cv">${wr}${wr === "—" ? "" : "%"}</span><span class="mb-cl">% acierto</span></div>
      <div class="mb-c" style="grid-column:span 2"><span class="mb-cv">${fmt(s.apostado)}</span><span class="mb-cl">Apostado (resueltas)</span></div>
    </div>
    ${!ap7.length ? `<div class="card"><p class="empty compact">Este bot no manda qué apuestas son de estos 7 días. Las tienes todas en el Historial.</p><button class="link-btn" data-section="apuestas">Ir al Historial${ico("chevR", "ico-sm")}</button></div>` : `<div class="card"><div class="card-head"><div class="card-title" role="heading" aria-level="3">${_pl(ap7.length, "apuesta", "apuestas")}</div><span class="card-meta">partidos desde hace 7 días</span></div>${[...ap7].sort((a, b) => (_diaDe(b) + (b.hora_partido || "")).localeCompare(_diaDe(a) + (a.hora_partido || ""))).map(renderBetItem).join("")}</div>`}`;
    }

    /* ── Tablero del mes (INV-MINI-50/51): neto del mes al frente, como el marcador, y debajo
       conteos, días +/−, ROI, % acierto, apostado y pico del neto acumulado del Calendario. ── */
    function _tableroMes(mes, netoMes, dG, dP) {
      const ap = DATA.apuestas.filter(a => (a.fecha_partido || a.fecha)?.startsWith(mes));
      let w = 0, l = 0, v = 0, p = 0, apo = 0, gan = 0;
      ap.forEach(a => { if (a.status === "win") { w++; apo += a.monto; gan += a.ganancia || a.monto || 0; } else if (a.status === "loss") { l++; apo += a.monto; } else if (a.status === "void") { v++; } else p++; });
      const md = DATA.grafica_meses.find(m => m.mes === mes);
      const netoMax = md != null ? md.neto_max : null;
      const pico = netoMax !== null && ap.length ? `<span class="mb-sub">Pico del neto acumulado <b class="${signColor(netoMax)}">${fmts(netoMax)}</b></span>` : "";
      const lead = `<div class="mb-lead"><span class="mb-l">Neto del mes</span><span class="mb-v ${netColor(netoMes)}">${fmts(netoMes)}</span>${pico}</div>`;
      const dias = (extra) => `<div class="mb-c"${extra}><span class="mb-cv"><span class="green">${dG}</span>–<span class="red">${dP}</span></span><span class="mb-cl">Días arriba–abajo</span></div>`;
      if (!ap.length) return `<div class="mes-board">${lead}${dias(' style="grid-column:1/-1"')}</div>`;
      const roi = apo > 0 ? (gan - apo) / apo * 100 : 0, wr = (w + l) > 0 ? `${(w / (w + l) * 100).toFixed(1)}%` : "—";
      return `<div class="mes-board">${lead}
      <div class="mb-c"><span class="mb-cv"><span class="green">${w}</span>–<span class="red">${l}</span></span><span class="mb-cl">Récord</span></div>
      <div class="mb-c"><span class="mb-cv yellow">${p}</span><span class="mb-cl">Pendientes${v ? ` · ${_pl(v, "nula", "nulas")}` : ""}</span></div>
      ${dias("")}
      <div class="mb-c"><span class="mb-cv ${signColor(roi)}">${roi >= 0 ? "+" : ""}${fmtp(roi)}</span><span class="mb-cl">ROI del mes${(w + l) < MUESTRA_MIN ? " · muestra pequeña" : ""}</span></div>
      <div class="mb-c"><span class="mb-cv">${wr}</span><span class="mb-cl">% acierto</span></div>
      <div class="mb-c"><span class="mb-cv">${fmt(apo)}</span><span class="mb-cl">Apostado</span></div>
    </div>`;
    }

    /* ── Tab: Calendario ──
       Rejilla mensual con la GANANCIA REAL (neto) ganada por día. Consume el campo
       aditivo DATA.grafica_dias de /api/stats (INV-XCUT-15; el cálculo vive 100% en
       el bot, INV-MINI-02). Estado de mes/día propio (mesCalActual/calDiaSel) para no
       interferir con el tab "Mes" (mesActual). Presentación pura: todo dato por esc(). */
    let mesCalActual = null, calDiaSel = null;
    // Mapa "YYYY-MM-DD" → {neto, wins, losses, n, apostado, ganado} (lectura O(1) por celda).
    function _calMap() {
      const m = {};
      (DATA.grafica_dias || []).forEach(d => { if (d && d.fecha) m[d.fecha] = d; });
      return m;
    }
    function renderCalendario() {
      if (!DATA || !mesesDisponibles.length) return '<div class="empty">Aún no hay apuestas para el calendario. Cuando se resuelva la primera, aquí verás la ganancia o pérdida de cada día.</div>';
      if (!mesCalActual || !mesesDisponibles.includes(mesCalActual)) mesCalActual = mesActual || mesesDisponibles[mesesDisponibles.length - 1];
      const mesHoy = _hoyMx().slice(0, 7);
      const avisoMes = !mesesDisponibles.includes(mesHoy) && mesCalActual === mesesDisponibles[mesesDisponibles.length - 1]
        ? `<p class="note-line">Este mes aún no tiene apuestas. Te mostramos ${esc(mesLabel(mesCalActual))}.</p>` : "";
      calDiaSel = null;
      const idx = mesesDisponibles.indexOf(mesCalActual);
      return `<h2 class="sr-only">Calendario</h2><div class="mes-selector">
    <button class="mes-nav" data-mescal-dir="-1" aria-label="Mes anterior" ${idx <= 0 ? "disabled" : ""}>${ico("chevL")}</button>
    <span class="mes-label" id="calLabel">${mesLabel(mesCalActual)}</span>
    <button class="mes-nav" data-mescal-dir="1" aria-label="Mes siguiente" ${idx >= mesesDisponibles.length - 1 ? "disabled" : ""}>${ico("chevR")}</button>
  </div>
  ${avisoMes}<div id="calBody">${renderCalContent()}</div>`;
    }
    function renderCalContent() {
      if (!mesCalActual) return '<div class="empty">No hay datos este mes</div>';
      const [y, mo] = mesCalActual.split("-").map(n => parseInt(n, 10));
      const mapa = _calMap();
      // Resumen del mes (suma de netos diarios del mes en curso).
      let netoMes = 0, diasGanados = 0, diasPerdidos = 0;
      Object.keys(mapa).forEach(f => {
        if (!f.startsWith(mesCalActual)) return;
        const nt = mapa[f].neto || 0;
        netoMes += nt;
        if (nt > 0) diasGanados++; else if (nt < 0) diasPerdidos++;
      });
      // getUTCDay: 0=Dom..6=Sáb → reindex a 0=Lun..6=Dom.
      const firstDow = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 6) % 7;
      const diasEnMes = new Date(Date.UTC(y, mo, 0)).getUTCDate();
      const dows = ["L", "M", "X", "J", "V", "S", "D"];
      let celdas = dows.map(d => `<div class="cal-dow">${d}</div>`).join("");
      for (let i = 0; i < firstDow; i++) celdas += `<div class="cal-cell cal-empty"></div>`;
      const diasResueltos = new Set(DATA.apuestas.filter(a => ["win", "loss", "void"].includes(a.status)).map(_diaDe));
      for (let d = 1; d <= diasEnMes; d++) {
        const fecha = `${mesCalActual}-${String(d).padStart(2, "0")}`;
        const info = mapa[fecha];
        if (info && !diasResueltos.has(fecha)) {
          celdas += `<button class="cal-cell cal-neutral" data-cal-day="${fecha}" aria-pressed="false" aria-label="${_diaLargo(fecha)}: apuestas pendientes${fecha < _hoyMx() ? ", vencidas" : ""}"><span class="cal-num" aria-hidden="true">${d}</span>${fecha < _hoyMx() ? `<i class="cal-pmark cal-pmark-v" aria-hidden="true">${ico("clock")}</i>` : `<i class="cal-pmark" aria-hidden="true"></i>`}</button>`;
          continue;
        }
        const nt = info ? info.neto : null;
        // INV-MINI-56: un día que aún no llega no se pinta igual que uno pasado sin apuestas.
        const futuro = !info && fecha > _hoyMx();
        const cls = (nt == null || nt === 0 ? "cal-neutral" : nt > 0 ? "cal-win" : "cal-loss") + (futuro ? " cal-futuro" : "");
        const monto = nt == null ? "" : `<span class="cal-net">${fmtsCompact(nt)}</span>`;
        const aria = info ? `${_diaLargo(fecha)}: ${fmts(nt)}, ${_pl(info.wins, "ganada", "ganadas")} y ${_pl(info.losses, "perdida", "perdidas")}` : `${_diaLargo(fecha)}: ${futuro ? "todavía no llega" : "sin apuestas"}`;
        celdas += `<button class="cal-cell ${cls}${fecha === _hoyMx() ? " cal-hoy" : ""}" data-cal-day="${fecha}" aria-pressed="false" aria-label="${esc(aria)}${fecha === _hoyMx() ? ", hoy" : ""}"><span class="cal-num" aria-hidden="true">${d}</span>${monto.replace('class="cal-net"', 'class="cal-net" aria-hidden="true"')}</button>`;
      }
      return `${_tableroMes(mesCalActual, netoMes, diasGanados, diasPerdidos)}
    <div class="cal-grid">${celdas}</div>
    ${_calLeyenda(celdas)}
    <div id="calDetail" class="cal-detail" aria-live="polite"><div class="empty">Toca un día para ver el detalle</div></div>`;
    }
    // INV-MINI-60: la leyenda solo nombra lo que se ve en el mes (antes, 7 elementos fijos).
    function _calLeyenda(celdas) {
      const hay = cls => celdas.includes(cls);
      const it = [
        [hay('cal-win"') || hay("cal-win "), `<i class="cal-dot cal-win"></i>Día en ganancia`],
        [hay('cal-loss"') || hay("cal-loss "), `<i class="cal-dot cal-loss"></i>Día en pérdida`],
        [hay("cal-neutral"), `<i class="cal-dot cal-neutral"></i>En 0 o sin apuestas`],
        [hay("cal-hoy"), `<i class="cal-dot cal-hoy-dot"></i>Hoy`],
        [hay('cal-pmark"'), `<i class="cal-pmark"></i>Apuesta sin jugar`],
        [hay("cal-pmark-v"), `<i class="cal-pmark cal-pmark-v">${ico("clock")}</i>Vencida, sin liquidar`],
      ].filter(([si]) => si);
      return it.length ? `<div class="cal-legend">${it.map(([, h]) => `<span>${h}</span>`).join("")}</div>` : "";
    }
    function cambiarMesCal(dir) {
      const idx = mesesDisponibles.indexOf(mesCalActual), nuevo = idx + dir;
      if (nuevo < 0 || nuevo >= mesesDisponibles.length) return;
      mesCalActual = mesesDisponibles[nuevo];
      const lbl = document.getElementById("calLabel");
      if (lbl) lbl.textContent = mesLabel(mesCalActual);
      const body = document.getElementById("calBody");
      if (body) body.innerHTML = renderCalContent();
      const ni = mesesDisponibles.indexOf(mesCalActual);
      document.querySelectorAll("[data-mescal-dir]").forEach(btn => { const d = parseInt(btn.dataset.mescalDir, 10), dis = (d === -1 && ni <= 0) || (d === 1 && ni >= mesesDisponibles.length - 1); btn.disabled = dis; btn.style.opacity = dis ? "0.3" : ""; btn.style.cursor = dis ? "default" : ""; });
    }
    function _diaLargo(fecha) {
      const [y, m, d] = fecha.split("-").map(Number);
      return new Date(y, m - 1, d).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
    }
    function calSelectDay(fecha, desplazar) {
      calDiaSel = fecha;
      document.querySelectorAll(".cal-cell[data-cal-day]").forEach(c => { const on = c.dataset.calDay === fecha; c.classList.toggle("cal-sel", on); c.setAttribute("aria-pressed", String(on)); });
      const det = document.getElementById("calDetail");
      if (!det) return;
      const info = _calMap()[fecha];
      const ap = DATA.apuestas.filter(a => (a.fecha_partido || a.fecha)?.slice(0, 10) === fecha);
      const [yy, mm, dd] = fecha.split("-").map(Number);
      const titulo = new Date(yy, mm - 1, dd).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "").replace(",", "");
      if (!info && ap.length === 0) { det.innerHTML = `<div class="cal-detail-head">${titulo}</div><div class="empty">Sin apuestas resueltas este día</div>`; return; }
      const pctDia = (info && info.apostado > 0) ? ` · ROI ${info.neto >= 0 ? "+" : "−"}${Math.abs(info.neto / info.apostado * 100).toFixed(0)}%` : "";
      // INV-MINI-62: «1 ganada · 2 perdidas» en palabras y sin ceros; las filas no repiten la fecha.
      const cuenta = info ? [info.wins ? `<span class="green">${_pl(info.wins, "ganada", "ganadas")}</span>` : "", info.losses ? `<span class="red">${_pl(info.losses, "perdida", "perdidas")}</span>` : ""].filter(Boolean).join(" · ") : "";
      const head = `<div class="cal-detail-head">${titulo}${info ? ` · <span class="${signColor(info.neto)}">${fmts(info.neto)}</span>${pctDia}${cuenta ? ` · ${cuenta}` : ""}` : ""}</div>`;
      det.innerHTML = head + (ap.length === 0 ? '<div class="empty">Sin apuestas</div>' : [...ap].reverse().map(a => renderGCard(a, true)).join(""));
      if (desplazar) det.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }

    /* ── Tab: Deportes ── */
    function renderDeportes() {
      const deps = [...DATA.deportes].sort((a, b) => b.roi - a.roi);
      if (!deps.length) return '<div class="empty">Aún no hay apuestas resueltas por deporte.</div>';
      const filas = deps.map(d => ({ nombre: d.nombre, wins: d.wins, losses: d.losses, roi: d.roi, neto: (d.ganado || 0) - (d.apostado || 0), sub: `${fmt(d.apostado)} apostado` }));
      // INV-MINI-60: la tabla ya da el ROI de cada deporte ordenado y marcado; la gráfica que lo
      // repetía (y su rótulo «ROI comparativo») se quitó. Ninguna cifra desaparece.
      return `<h2 class="section-header">ROI por <span>deporte</span></h2>
    <div class="card">${_notaMuestra(filas)}${_tablaRoi(filas, "Deporte")}</div>`;
    }

    // INV-MINI-59: Deportes y Tipos comparten tabla (récord, % acierto, ROI y neto). El mejor y el menor
    // ROI se marcan en su fila en vez de repetirse en tarjetas aparte. El nombre en tiza; el color,
    // solo en la cifra y por su signo (un «mejor» negativo no va en verde).
    const _notaMuestra = filas => filas.some(f => (f.wins + f.losses) < MUESTRA_MIN) ? `<p class="sec-intro">«Muestra pequeña»: menos de ${MUESTRA_MIN} apuestas resueltas, su ROI cambia mucho con un solo resultado.</p>` : "";
    function _tablaRoi(filas, col) {
      const n = filas.length;
      return `<div class="table-wrap"><table class="data-table roi-tabla">
      <thead><tr><th>${col}</th><th>Récord</th><th class="num">ROI · neto</th></tr></thead>
      <tbody>${filas.map((f, i) => {
        const res = f.wins + f.losses;
        const ext = n > 1 && i === 0 ? `<span class="tag-ext">Mejor ROI</span>` : n > 1 && i === n - 1 ? `<span class="tag-ext">Menor ROI</span>` : "";
        const sub = [f.sub, res < MUESTRA_MIN ? "muestra pequeña" : ""].filter(Boolean).join(" · ");
        return `<tr><td>${ext}${esc(f.nombre)}${sub ? `<div class="wlog-sub">${sub}</div>` : ""}</td><td>${f.wins}–${f.losses}<div class="wlog-sub">${res ? (f.wins / res * 100).toFixed(1) : "0.0"}% de acierto</div></td><td class="num"><span class="${signColor(f.roi)}">${f.roi > 0 ? "+" : ""}${fmtp(f.roi)}</span><div class="wlog-sub ${signColor(f.neto)}">${fmts(f.neto)}</div></td></tr>`;
      }).join("")}</tbody>
      </table></div>`;
    }
    /* ── Tab: Tipos ── */
    function renderTipos() {
      const tipos = calcRoiPorTipo();
      if (!tipos.length) return `<h2 class="section-header">ROI por <span>tipo de apuesta</span></h2><div class="empty">Necesitas al menos una apuesta ganada o perdida para ver este análisis.</div>`;
      const filas = tipos.map(t => ({ nombre: tipoNombre(t.tipo), wins: t.wins, losses: t.losses, roi: t.roi, neto: t.neto, sub: t.cuotaMedia > 0 ? `cuota media ${t.cuotaMedia.toFixed(2)}` : "" }));
      return `<h2 class="section-header">ROI por <span>tipo</span></h2>
    <div class="card"><div class="card-title" role="heading" aria-level="3">Mezcla por tipo · % de lo apostado</div>${renderTipoMixLegend(_porApostado(tipos))}${window.innerWidth >= 768 ? chartPlaceholder("chartTipoMix", "tipomix") : ""}</div>
    <div class="card"><div class="card-title" role="heading" aria-level="3">Rendimiento por tipo</div>${_notaMuestra(filas)}${_tablaRoi(filas, "Tipo")}</div>`;
    }

    // Paleta fija por tipo (mismo verde acento + tonos complementarios del tema,
    // sin introducir colores ajenos a la identidad visual existente).
    // Categorías (no resultados): sin verde ni rojo para no confundirlas con ganada/perdida (INV-MINI-51).
    // INV-MINI-51: categorías en tiza y verdes de cancha, en escala por volumen (la primera es la que más
    // pesa), cada paso claramente más oscuro o claro que el anterior. El amarillo es solo selección y acción.
    const TIPO_MIX_OSCURO = ["#F2F4EF", "#C2D9CB", "#93BCA5", "#6A9F84", "#4A8067", "#336650", "#24503E"];
    const TIPO_MIX_CLARO = ["#0B2A1F", "#1F4D3A", "#356F55", "#4F8E71", "#72AA8F", "#98C3AC", "#BFD9CA"];
    // INV-MINI-53: nombre en español de los tipos que el bot guarda en inglés (solo para mostrar; el valor no cambia).
    const _TIPO_ES = { "BTTS": "Ambos anotan", "Props": "Props de jugador", "Moneyline": "Ganador", "Total O/U": "Más/Menos", "Handicap": "Hándicap" };
    function tipoNombre(t) { return _TIPO_ES[t] || t; }
    const _porApostado = tipos => [...tipos].sort((a, b) => (b.apo || 0) - (a.apo || 0));
    // INV-MINI-58: el mercado del bot (a menudo en inglés) se enseña en español en las filas;
    // el texto original queda en el title. Solo para mostrar: el valor guardado no cambia.
    const _MERCADO_ES = [
      [/\bBoth Teams To Score\b|\bBTTS\b/gi, "Ambos anotan"], [/\bDouble Chance\b/gi, "Doble oportunidad"],
      [/\bDraw No Bet\b/gi, "Empate no apuesta"], [/\bAsian Handicap\b/gi, "Hándicap asiático"], [/\bHandicap\b/gi, "Hándicap"],
      [/\bMoneyline\b|\bMatch Winner\b|\bTo Win\b/gi, "Ganador"],
      [/\bTotal Over\b/gi, "Más de"], [/\bTotal Under\b/gi, "Menos de"], [/\bOver\b/gi, "Más de"], [/\bUnder\b/gi, "Menos de"], [/\bTotals?\b/gi, "Total"],
      [/\bPlayer Points\b/gi, "Puntos del jugador"], [/\bPlayer Rebounds\b/gi, "Rebotes del jugador"], [/\bPlayer Assists\b/gi, "Asistencias del jugador"],
      [/\b1st Half\b|\bFirst Half\b/gi, "1.ª parte"], [/\b2nd Half\b|\bSecond Half\b/gi, "2.ª parte"],
      [/\bDraw\b/gi, "Empate"], [/\bYes\b/gi, "Sí"], [/\bHome\b/gi, "Local"], [/\bAway\b/gi, "Visitante"],
      [/\bCorners\b/gi, "córners"], [/\bCards\b/gi, "tarjetas"], [/\bGoals\b/gi, "goles"], [/\bPoints\b/gi, "puntos"],
      [/\bGames\b/gi, "juegos"], [/\bRuns\b/gi, "carreras"], [/\bPlayer Props\b/gi, "Props de jugador"],
    ];
    function mercadoEs(t) { let s = String(t || ""); for (const [re, es] of _MERCADO_ES) s = s.replace(re, es); return s; }
    // Mercado listo para pintar: texto en español y, si cambió, el original en el title.
    function mercadoHtml(raw) {
      const es = mercadoEs(raw);
      return es === raw ? esc(raw) : `<span title="${esc(raw)}">${esc(es)}</span>`;
    }
    function tipoMixColor(i) { const r = document.documentElement.dataset.theme === "light" ? TIPO_MIX_CLARO : TIPO_MIX_OSCURO; return r[i % r.length]; }

    function renderTipoMixLegend(tipos) {
      // INV-MINI-56: «% de lo apostado» = unidades apostadas por tipo (antes contaba apuestas).
      // Con dona (escritorio) el punto de color la enlaza; en móvil una barra proporcional.
      // INV-MINI-59: aquí solo la parte de lo apostado (el acierto vive en la tabla) y las partes
      // enteras suman 100 (redondeo por restos mayores).
      const totalApo = tipos.reduce((s, t) => s + (t.apo || 0), 0) || 1;
      const conDona = window.innerWidth >= 768;
      const exactos = tipos.map(t => (t.apo || 0) / totalApo * 100);
      const enteros = exactos.map(Math.floor);
      let falta = Math.round(exactos.reduce((s, x) => s + x, 0)) - enteros.reduce((s, x) => s + x, 0);
      exactos.map((x, i) => [x - enteros[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { enteros[i]++; falta--; } });
      return `<div class="mix-legend">${tipos.map((t, i) => {
        const pct = exactos[i];
        const marca = conDona ? `<i class="mix-dot" style="background:${tipoMixColor(i)}"></i>` : "";
        return `<div class="mix-legend-item">${marca}<span class="mix-name">${esc(tipoNombre(t.tipo))}</span><span class="mix-pct">${enteros[i]}%</span>${conDona ? "" : `<span class="mix-bar" aria-hidden="true"><i style="width:${pct.toFixed(1)}%"></i></span>`}</div>`;
      }).join("")}</div>`;
    }

    function makeChartTipoMix() {
      const c = document.getElementById("chartTipoMix");
      if (!c) return;
      destroyChart("tipomix");
      const tipos = _porApostado(calcRoiPorTipo());
      if (!tipos.length) return;
      charts.tipomix = new Chart(c, { type: "doughnut", data: { labels: tipos.map(t => tipoNombre(t.tipo)), datasets: [{ data: tipos.map(t => +(t.apo || 0).toFixed(2)), backgroundColor: tipos.map((_, i) => tipoMixColor(i)), borderColor: cssVar("--card"), borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "65%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${fmt(ctx.parsed)} apostadas` } } } } });
    }

    /* ── Tab: Temporal ── */
    function renderTemporal() {
      const data = calcTemporal();
      if (!data.porDia.length && !data.porHora.length) return `<h2 class="section-header">Análisis <span>temporal</span></h2><div class="empty">Necesitas apuestas con fecha y hora del partido para ver en qué días y horas te va mejor.</div>`;
      const maxAbsHora = Math.max(...data.porHora.map(d => Math.abs(d.roi)), 1);
      return `<h2 class="section-header">¿Cuándo <span>rinde más</span>?</h2>
    ${data.porDia.length ? `
    <div class="card"><div class="card-title" role="heading" aria-level="3">Por día de la semana</div>
      <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Día</th><th>Récord</th><th class="num">ROI</th><th class="num">Neto</th></tr></thead>
      <tbody>${data.porDia.map(d => {
        const best = data.porDia.length > 1 && d.roi === Math.max(...data.porDia.map(x => x.roi)) && d.roi > 0;
        return `<tr><td>${d.label}${best ? `<div class="wlog-sub">mejor día${(d.wins + d.losses) < MUESTRA_MIN ? " · muestra pequeña" : ""}</div>` : ""}</td><td>${d.wins}–${d.losses}<div class="wlog-sub">${d.wr.toFixed(1)}% de acierto</div></td><td class="num ${signColor(d.roi)}">${d.roi >= 0 ? "+" : ""}${fmtp(d.roi)}</td><td class="num ${signColor(d.neto)}">${fmts(d.neto)}</td></tr>`;
      }).join("")}</tbody>
      </table></div>
    </div>`: ""}
    ${data.porHora.length ? `
    <div class="card">
      <div class="card-title" role="heading" aria-level="3">Por franja horaria (hora de publicación)</div>
      ${data.horaMin ? `<div style="font-size:12px;color:var(--text-2);margin-bottom:8px">Rango real de publicación (todo el historial): <strong>${data.horaMin}</strong> — <strong>${data.horaMax}</strong></div>` : ""}
      ${data.porHora.map(d => {
        const barW = Math.min(100, Math.abs(d.roi) / maxAbsHora * 100);
        const col = d.roi >= 0 ? "var(--win)" : "var(--loss)";
        const best = d.roi === Math.max(...data.porHora.map(x => x.roi));
        return `<div class="dia-row">
          <span class="dia-label${best && d.roi > 0 ? " dia-best" : ""}">${d.label}${best && d.roi > 0 ? ((d.wins + d.losses) < MUESTRA_MIN ? " · mejor (muestra pequeña)" : " · mejor") : ""}</span>
          <div class="dia-bar-wrap"><div class="dia-bar-fill" style="width:${barW}%;background:${col}"></div></div>
          <span class="dia-roi" style="color:${col}">${d.roi >= 0 ? "+" : ""}${d.roi.toFixed(1)}%</span>
          <span class="dia-wl">${d.wins}–${d.losses}</span>
        </div>`;
      }).join("")}
    </div>`: `
    <div class="card"><div class="card-title" role="heading" aria-level="3">Por franja horaria</div>
      <div class="empty compact">Todavía no hay picks con hora de publicación fiable, así que no se puede ver a qué hora rinden más. Aparece en cuanto el bot registre picks del canal con su hora.</div></div>`}
    <div class="explainer">El día es el del partido. La hora es la de publicación del pick en el canal (hora de CDMX); los picks sin hora fiable no entran.</div>`;
    }

    /* ── Tab: Rolling ROI ── */
    let rollingShow = 30; // puntos rodantes visibles por defecto (selector de rango)
    function renderRolling() {
      const VENTANA = 20;
      const points = calcRolling(VENTANA);
      const res = DATA.apuestas.filter(a => a.status === "win" || a.status === "loss").length;
      if (!points.length) return `<h2 class="section-header">ROI de las <span>últimas 20</span></h2><div class="empty">Necesitas al menos ${VENTANA} apuestas resueltas. Tienes ${res}.</div>`;
      const ultimo = points[points.length - 1];
      // INV-MINI-60: con 20 apuestas la línea se mueve mucho por suerte. El veredicto solo lleva color
      // cuando el cambio de las 3 últimas se confirma también frente a 10 apuestas atrás.
      const _dir = k => { if (points.length <= k) return 0; const d = ultimo.roi - points[points.length - 1 - k].roi; return d > 3 ? 1 : d < -3 ? -1 : 0; };
      const corto = _dir(2), largo = _dir(10);
      const sostenido = corto !== 0 && corto === largo;
      const tendencia = points.length < 3 ? "—" : corto === 0 ? "Estable"
        : sostenido ? (corto > 0 ? "Mejorando" : "Empeorando")
        : (corto > 0 ? "Sube, sin confirmar" : "Baja, sin confirmar");
      return `<h2 class="section-header">ROI de las <span>últimas 20</span></h2>
    <div class="rolling-kpi">
      <div class="rolling-kpi-item">
        <div class="rolling-kpi-val ${signColor(ultimo.roi)}">${ultimo.roi >= 0 ? "+" : ""}${fmtp(ultimo.roi)}</div>
        <div class="rolling-kpi-lbl">ROI</div>
      </div>
      <div class="rolling-kpi-item">
        <div class="rolling-kpi-val">${ultimo.wr.toFixed(1)}%</div>
        <div class="rolling-kpi-lbl">% acierto</div>
      </div>
      <div class="rolling-kpi-item">
        <div class="rolling-kpi-val ${netColor(ultimo.netoVentana)}">${fmts(ultimo.netoVentana)}</div>
        <div class="rolling-kpi-lbl">Neto</div>
      </div>
    </div>
    <div class="card" style="margin-bottom:8px">
      <div class="card-title" role="heading" aria-level="3">Tendencia reciente</div>
      <div class="trend-v ${tendencia === "Mejorando" ? "green" : tendencia === "Empeorando" ? "red" : ""}">${ico(corto > 0 ? "up" : corto < 0 ? "down" : "minus", "ico-sm")}${tendencia}</div>
      ${!sostenido && corto !== 0 ? `<p class="sec-intro">El cambio de las últimas apuestas todavía no se ve frente a 10 apuestas atrás: puede ser suerte.</p>` : ""}
    </div>
    <div class="card"><div class="card-title" role="heading" aria-level="3">ROI de cada ${VENTANA} apuestas seguidas</div>
      <div class="range-sel" role="group" aria-label="Puntos que se muestran"><span class="range-lbl">Puntos</span>
        <button class="range-chip ${rollingShow === 30 ? "active" : ""}" data-rolling-show="30" aria-label="Los últimos 30 puntos" aria-pressed="${rollingShow === 30}">30</button>
        <button class="range-chip ${rollingShow === 60 ? "active" : ""}" data-rolling-show="60" aria-label="Los últimos 60 puntos" aria-pressed="${rollingShow === 60}">60</button>
        <button class="range-chip ${rollingShow >= 9999 ? "active" : ""}" data-rolling-show="9999" aria-label="Todos los puntos" aria-pressed="${rollingShow >= 9999}">Todos</button>
      </div>
      ${chartPlaceholder("chartRolling", "rolling", true)}</div>
    <div class="explainer"><strong>Cómo se lee:</strong> cada punto es el ROI de las ${VENTANA} apuestas cerradas que terminan ahí. Con solo ${VENTANA} apuestas por punto, la línea sube y baja mucho por suerte: una caída de unos días es normal. Preocúpate si se queda abajo varias semanas; por eso «Empeorando» solo sale en rojo cuando la caída se mantiene.</div>`;
    }

    /* ── Tab: Kelly ── */
    function renderKelly() {
      const k = calcKelly();
      if (!k) return `<h2 class="section-header">Criterio de <span>Kelly</span></h2><div class="empty">Necesitas al menos 10 apuestas resueltas con cuota. Llevas ${_resueltasN()}.</div>`;
      // Sin ventaja (EV ≤ 0) Kelly recomienda no apostar: no se enseñan fracciones a 0 % con estrella.
      if (!(k.f > 0)) return `<h2 class="section-header">Criterio de <span>Kelly</span></h2>
    <div class="card">
      <div class="card-title" role="heading" aria-level="3">Sin ventaja con este historial</div>
      <p class="card-text">Con un ${k.p.toFixed(1)} % de acierto y cuota media ${k.cuotaMedia.toFixed(2)}, el valor esperado es ${k.ev.toFixed(3)} por unidad. Kelly recomienda <b>no apostar</b> hasta que el historial muestre ventaja.</p>
    </div>`;
      // INV-MINI-54: la cifra a usar es la del veredicto de Capital (cuarto de Kelly con la cuota
      // de cada apuesta, del bot). Este cálculo con medias queda plegado como explicación.
      const kellyPct = Math.min(k.f * 100, 25);
      return `<h2 class="section-header">Criterio de <span>Kelly</span></h2>
    <div class="card">
      <p class="card-text">Kelly dice qué parte del capital apostar para que crezca lo más rápido posible. La cifra que usar es la del veredicto de arriba: un cuarto de Kelly calculado con la cuota de cada apuesta.</p>
      <details class="ed-fold cap-fold"><summary>Cálculo con tus medias</summary>
        <p class="cap-fold-txt">Con tu % de acierto y tu cuota media sale otra cifra, porque la cuota media no distingue a qué cuota ganas y a cuál pierdes.</p>
        <div class="cap-row"><span>% acierto</span><b>${k.p.toFixed(1)}%</b></div>
        <div class="cap-row"><span>Cuota media</span><b>${k.cuotaMedia.toFixed(2)}</b></div>
        <div class="cap-row"><span>Rinde cada 1u apostada</span><b>${k.ev >= 0 ? "+" : "−"}${Math.abs(k.ev).toFixed(2)}u</b></div>
        <div class="cap-row"><span>Kelly completo</span><b>${(k.f * 100).toFixed(1)}%</b></div>
        <div class="kelly-meter" role="img" aria-label="Kelly completo: ${kellyPct.toFixed(1)} % en una escala de 0 a 25 %"><div class="kelly-fill" style="width:${(kellyPct / 25) * 100}%"></div></div>
        <div class="kelly-scale"><span>0 %</span><span>escala hasta 25 % del capital</span><span>25 %</span></div>
        <div class="cap-row"><span>Medio Kelly</span><b>${(k.fMedio * 100).toFixed(1)}%</b></div>
        <div class="cap-row"><span>Cuarto de Kelly</span><b>${(k.fCuarto * 100).toFixed(1)}%</b></div>
        <p class="cap-fold-txt">El Kelly completo pasa por rachas muy duras; las fracciones crecen algo menos y se mueven mucho menos. Los porcentajes son sobre todo tu capital disponible.</p>
      </details>
    </div>`;
    }

    /* ── Patrones IA: conversión de Markdown de Claude a render enriquecido ──
       El texto que devuelve Claude cambia en cada análisis, así que el parser
       trabaja sobre patrones estables (encabezados ##, líneas de métricas
       ROI/WR, confianza, recomendaciones 💡, avisos ⚠️). Todo lo que no encaje
       cae con gracia a un párrafo: nunca se pierde contenido. */
    function _patInline(s) {
      // Resalta porcentajes y montos con signo (+verde / −rojo)
      s = s.replace(/([+\-−]\s?\d+(?:[.,]\d+)?\s?%)/g, m => `<span class="pat-num ${/[-−]/.test(m) ? "neg" : "pos"}">${m}</span>`);
      s = s.replace(/([+\-−]\s?\d[\d.,]*\s?€)/g, m => `<span class="pat-num ${/[-−]/.test(m) ? "neg" : "pos"}">${m}</span>`);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      return s;
    }
    function _patSplitIcon(txt) {
      const sp = txt.indexOf(" ");
      if (sp > 0) {
        const first = txt.slice(0, sp);
        if (!/[A-Za-z0-9À-ÿ]/.test(first)) return { ico: first, rest: txt.slice(sp + 1).trim() };
      }
      return { ico: "", rest: txt };
    }
    function _patIsStat(line) {
      const t = line.trim();
      if (/^(📈|📉)/.test(t)) return true;
      return /\bROI\b/i.test(t) && /\bWR\b/i.test(t) && /%/.test(t);
    }
    function _patKind(line) {
      const t = line.trim();
      if (_patIsStat(line)) return "stat";
      if (/confianza/i.test(t)) return "conf";
      if (t.startsWith("💡")) return "tip";
      if (t.startsWith("⚠")) return "warn";
      if (t.startsWith("✅")) return "note";
      if (/^[-–—•]\s+/.test(t)) return "bullet";
      if (/^\d+[.)]\s+/.test(t)) return "num";
      return "text";
    }
    function _patTheme(txt) {
      const t = txt.toLowerCase();
      if (/plan de acci|plan\b/.test(t)) return "plan";
      if (/anti.?patr|evitar|fuga|❌|🚫|✕/.test(t)) return "bad";
      if (/fuerte|\+ev|favorab|✅|ganador/.test(t)) return "good";
      return "info";
    }
    function _patChip(k, v, cls) {
      return `<span class="pat-metric pat-metric--${cls}"><span class="pat-metric-k">${esc(k)}</span><span class="pat-metric-v">${esc(v)}</span></span>`;
    }
    function _patMetrics(line) {
      const chips = [];
      const roi = line.match(/ROI\s*([+\-−]?\s*\d+(?:[.,]\d+)?)\s*%/i);
      if (roi) { const v = roi[1].replace(/\s/g, "").replace("−", "-"); chips.push(_patChip("ROI", v + "%", v.startsWith("-") ? "roi-neg" : "roi-pos")); }
      const wr = line.match(/\bWR\s*[: ]?\s*(\d+(?:[.,]\d+)?)\s*%/i) || line.match(/winrate\s*[: ]?\s*(\d+(?:[.,]\d+)?)\s*%/i);
      if (wr) chips.push(_patChip("WR", wr[1] + "%", "wr"));
      const smp = line.match(/(\d+)\s*W\s*[-–—]\s*(\d+)\s*L/i);
      if (smp) chips.push(_patChip("Muestra", smp[1] + "W-" + smp[2] + "L", "sample"));
      const mon = line.match(/([+\-−]?\s*\d[\d.,]*\s*€)/);
      if (mon) { const v = mon[1].replace(/\s/g, "").replace("−", "-"); chips.push(_patChip("Neto", v, v.startsWith("-") ? "money-neg" : "money-pos")); }
      if (!chips.length) return `<div class="pat-p">${_patInline(line.trim())}</div>`;
      return `<div class="pat-metrics">${chips.join("")}</div>`;
    }
    function _patConf(line) {
      const m = line.match(/confianza\s*:?\s*(.+)$/i);
      const lbl = (m ? m[1] : line).replace(/[*_`🛡️]/g, "").trim();
      const low = lbl.toLowerCase();
      const cls = /baja/.test(low) ? "baja" : /alta/.test(low) ? "alta" : /media/.test(low) ? "media" : "baja";
      return `<div class="pat-conf pat-conf--${cls}"><span class="pat-conf-dot"></span>Confianza <strong>${_patInline(lbl)}</strong></div>`;
    }
    function _patCallLine(line, cls) {
      const { rest } = _patSplitIcon(line.trim());
      const lbl = cls === "warn" ? "Ojo" : cls === "note" ? "Bien" : "Idea";
      return `<div class="pat-${cls}"><span class="pat-lbl">${lbl}</span><span>${_patInline(rest)}</span></div>`;
    }
    function _patSteps(block) {
      const rows = block.map((l, i) => {
        const m = l.trim().match(/^\d+[.)]\s+(.*)$/);
        return `<div class="pat-step"><span class="pat-step-n">${i + 1}</span><span class="pat-step-t">${_patInline((m ? m[1] : l).trim())}</span></div>`;
      });
      return `<div class="pat-steps">${rows.join("")}</div>`;
    }
    function _patBullets(block) {
      const items = block.map(l => `<li>${_patInline(l.trim().replace(/^[-–—•]\s+/, ""))}</li>`);
      return `<ul class="pat-list">${items.join("")}</ul>`;
    }
    function _patCard(block, theme) {
      let inner = "", titled = false;
      for (const line of block) {
        const k = _patKind(line);
        if (k === "stat") inner += _patMetrics(line);
        else if (k === "conf") inner += _patConf(line);
        else if (k === "tip" || k === "warn" || k === "note") inner += _patCallLine(line, k);
        else if (k === "bullet") inner += `<div class="pat-li">${_patInline(line.trim().replace(/^[-–—•]\s+/, ""))}</div>`;
        else if (!titled) { inner += `<div class="pat-card-title">${_patInline(line.trim())}</div>`; titled = true; }
        else inner += `<div class="pat-p">${_patInline(line.trim())}</div>`;
      }
      return `<div class="pat-card pat-card--${theme}">${inner}</div>`;
    }
    function _patCallout(block) {
      let out = "";
      for (const line of block) {
        const k = _patKind(line);
        if (k === "tip" || k === "warn" || k === "note") out += _patCallLine(line, k);
        else if (k === "conf") out += _patConf(line);
        else if (k === "bullet") out += `<div class="pat-li">${_patInline(line.trim().replace(/^[-–—•]\s+/, ""))}</div>`;
        else out += `<div class="pat-p">${_patInline(line.trim())}</div>`;
      }
      return out;
    }
    function _patBlock(block, theme) {
      if (block.every(l => /^\d+[.)]\s+/.test(l.trim()))) return _patSteps(block);
      if (block.every(l => /^[-–—•]\s+/.test(l.trim()))) return _patBullets(block);
      if (block.some(_patIsStat) || block.some(l => /confianza/i.test(l))) return _patCard(block, theme);
      return _patCallout(block);
    }
    function _patHeader(txt, lvl, theme) {
      const { rest } = _patSplitIcon(txt);
      if (lvl === 1) return `<div class="pat-hero"><span>${_patInline(rest)}</span></div>`;
      return `<div class="pat-sec pat-sec--${theme}"><span>${_patInline(rest)}</span></div>`;
    }
    function renderPatronesMarkdown(raw) {
      const lines = esc(raw || "").replace(/\r/g, "").split("\n");
      let html = "", block = [], theme = "info";
      const flush = () => { if (block.length) { html += _patBlock(block, theme); block = []; } };
      for (const ln of lines) {
        const line = ln.replace(/\s+$/, "");
        if (!line.trim()) { flush(); continue; }
        const h = line.match(/^(#{1,3})\s+(.*)$/);
        if (h) { flush(); theme = _patTheme(h[2]); html += _patHeader(h[2].trim(), h[1].length, theme); continue; }
        if (/^\s*([-–—_*=]\s*){3,}$/.test(line)) { flush(); continue; } // separador ---
        block.push(line);
      }
      flush();
      return `<div class="pat-wrap">${html}</div>`;
    }

    /* ── Motor de Neto Mensual (ANM): render de tarjetas/chips ──
       Consume el campo aditivo neto_mensual de /api/patterns. Presentación pura
       (esc() + sin eventos inline). Tolera ausencia/error del campo. */
    function renderNetoMensual(nm) {
      if (!nm || nm.error || !Array.isArray(nm.por_mes) || !nm.por_mes.length) return "";
      const money = v => (v >= 0 ? "+" : "") + Math.round(v).toLocaleString("es-MX");
      const dom = nm.patron_dominante;
      const mejor = nm.mejor_mes;
      // Pico neto del mejor mes, con fallback a neto final (datos cacheados sin neto_max).
      const _mejorPico = mm => (typeof mm.neto_max === "number") ? mm.neto_max : mm.neto;

      const resumen = `
        <div class="nm-resumen">
          <div class="nm-stat">
            <span class="nm-stat-k">Motor dominante</span>
            <span class="nm-stat-v">${dom ? esc(dom.patron) : "—"}</span>
            <small>${dom ? `top en ${dom.meses_top} ${dom.meses_top === 1 ? "mes" : "meses"} · neto ${money(dom.neto_acumulado)}` : ""}</small>
          </div>
          <div class="nm-stat">
            <span class="nm-stat-k">Mejor mes</span>
            <span class="nm-stat-v ${mejor && _mejorPico(mejor) >= 0 ? "pos" : ""}">${mejor ? esc(mejor.mes) : "—"}</span>
            <small>${mejor ? `pico ${money(_mejorPico(mejor))} · ${esc(mejor.driver.patron)}` : ""}</small>
          </div>
          <div class="nm-stat">
            <span class="nm-stat-k">Estabilidad</span>
            <span class="nm-stat-v ${nm.estabilidad === "sistematico" ? "pos" : "neg"}">${nm.estabilidad === "sistematico" ? "Sistemática" : "Variable"}</span>
            <small>${nm.estabilidad === "sistematico" ? "patrón recurrente" : "depende del azar"}</small>
          </div>
        </div>`;

      const tarjetas = nm.por_mes.slice().reverse().map(m => {
        const d = m.driver;
        // Pico neto intra-mes (neto máximo alcanzado). Fallback a neto final si el
        // backend aún no envía neto_max (análisis cacheado previo).
        const pico = (typeof m.neto_max === "number") ? m.neto_max : m.neto;
        const conc = Math.min(100, Math.max(0, m.concentracion_pct || 0));
        const lowBadge = d.muestra_baja ? `<span class="nm-badge low">muestra baja</span>` : "";
        const dims = ["deporte", "tipo", "dia", "cuota"].map(k => {
          const dd = m.por_dimension && m.por_dimension[k];
          return dd ? `<span class="nm-dim"><b>${esc(dd.valor)}</b> ${money(dd.neto)}</span>` : "";
        }).join("");
        return `
          <div class="nm-card">
            <div class="nm-card-head">
              <span class="nm-mes">${esc(m.mes)}</span>
              <span class="nm-neto ${pico >= 0 ? "pos" : "neg"}">${money(pico)}<small class="nm-neto-tag">pico</small></span>
            </div>
            <div class="nm-driver">
              <span class="nm-chip">${esc(d.patron)}</span>${lowBadge}
              <small>${d.wins}–${d.losses} · ROI ${Math.round(d.roi)}%</small>
            </div>
            <div class="nm-bar" title="Concentración del neto en el driver">
              <div class="nm-bar-fill" style="width:${conc.toFixed(0)}%"></div>
              <span class="nm-bar-lbl">${conc.toFixed(0)}% del neto</span>
            </div>
            <div class="nm-dims">${dims}</div>
          </div>`;
      }).join("");

      return `
        <div class="nm-wrap">
          <div class="pat-sec pat-sec--info"><span>Motor de Neto Mensual</span></div>
          ${resumen}
          <div class="nm-grid">${tarjetas}</div>
        </div>`;
    }

    /* ── Tab: Patrones IA ── */
    // Reconciliación con el bot al abrir el tab: trae el último análisis persistido
    // vía ?peek=true (el bot NO genera, no consume presupuesto Anthropic), de modo
    // que la web refleje el análisis hecho desde Telegram y viceversa. Fire-and-forget:
    // pinta primero lo de localStorage y repinta solo si el servidor trae uno más nuevo.
    async function peekPatrones() {
      try {
        const res = await fetchRetry503(`${API_URL}/api/patterns?peek=true`, { headers: apiHeaders() });
        if (!res.ok) return;                         // silencioso: conservamos lo local
        const server = await res.json();
        if (server.error || !server.analisis) return; // nada persistido aún → conservar local
        const localTs = (_patronesData && _patronesData.timestamp) || 0;
        if (!_patronesData || (server.timestamp || 0) > localTs) {
          _patronesData = server;
          _guardarPatrones(server);
          if (tabActual === "patrones" && !_patronesCargando) renderPatrones();
        }
      } catch (_) { /* offline → conservar lo local */ }
    }

    const _resueltasN = () => (DATA?.resumen?.wins || 0) + (DATA?.resumen?.losses || 0);
    async function fetchPatrones(force = false) {
      if (_patronesCargando) return;
      _patronesCargando = true;
      const el = document.getElementById("patrones");
      if (el) {
        el.innerHTML = `<h2 class="section-header">Patrones <span>IA</span></h2>
          <div class="empty" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:40px 20px">
            <div class="loader-bar ai-wait" aria-hidden="true"><div class="loader-bar-fill"></div></div>
            <p>Claude está revisando tu historial para ver en qué te va mejor y peor…</p>
            <small style="color:var(--text-3)">(Este proceso puede tardar unos 10-20 segundos)</small>
          </div>`;
      }
      try {
        const url = `${API_URL}/api/patterns` + (force ? "?force=true" : "");
        // Generar cuesta: sin reintentos automáticos si se pide un análisis nuevo.
        const res = force
          ? await fetchConTimeout(url, { headers: apiHeaders() }, 90000)
          : await fetchRetry503(url, { headers: apiHeaders() });
        _patronesData = await safeJson(res);
        if (!_patronesData.error) _guardarPatrones(_patronesData);
      } catch (e) {
        _patronesData = { error: e?.name === "AbortError"
          ? "El análisis tardó demasiado. Prueba de nuevo en unos minutos."
          : e.message };
      } finally {
        _patronesCargando = false;
        renderPatrones();
      }
    }

    function renderPatrones() {
      const el = document.getElementById("patrones");
      if (!el) return "";

      // Al abrir el tab, reconciliar UNA vez con el bot (peek, sin generar) para
      // reflejar el último análisis hecho desde Telegram. Repinta solo si trae algo
      // más nuevo que lo guardado en localStorage. No interfiere con una generación.
      if (!_patronesPeekDone && !_patronesCargando) {
        _patronesPeekDone = true;
        peekPatrones();
      }

      // Si no hay datos en memoria, intentar recuperar del último análisis
      // guardado (localStorage) antes de lanzar una llamada a Claude.
      if (!_patronesData && !_patronesCargando) {
        const cached = _cargarPatronesGuardados();
        if (cached) {
          _patronesData = cached;
        } else {
          // Primera vez (nada guardado todavía) → mostrar pantalla de bienvenida
          // con botón explícito. NO lanzar análisis automático.
          el.innerHTML = `<h2 class="section-header">Patrones <span>IA</span></h2>
            <div class="explainer" style="margin-bottom:16px">
              Claude revisa tus apuestas resueltas y te dice en qué deportes, mercados, días y cuotas te va mejor o peor. Tarda unos 20 segundos.
            </div>
            <div class="empty" style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:32px 20px">
              ${_resueltasN() < 30
                ? `<p style="text-align:center;margin:0">Necesitas al menos 30 apuestas resueltas para buscar patrones. Llevas ${_resueltasN()}.</p>`
                : `<p style="text-align:center;margin:0">Todavía no has buscado patrones en este canal.</p>
              <button class="retry-btn" data-action="force-patrones" style="margin:0;padding:10px 20px;font-size:14px">Buscar patrones</button>`}
            </div>`;
          return el.innerHTML;
        }
      }

      if (_patronesCargando) {
        el.innerHTML = `<h2 class="section-header">Patrones <span>IA</span></h2>
          <div class="empty" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:40px 20px">
            <div class="loader-bar ai-wait" aria-hidden="true"><div class="loader-bar-fill"></div></div>
            <p>Claude está revisando tu historial para ver en qué te va mejor y peor…</p>
            <small style="color:var(--text-3)">(Este proceso puede tardar unos 10-20 segundos)</small>
          </div>`;
        return el.innerHTML;
      }

      if (_patronesData.error) {
        el.innerHTML = `<h2 class="section-header">Patrones <span>IA</span></h2>
          <div class="empty">
            <p>No se pudieron cargar los patrones.</p>
            <p class="note-line">${esc(_errTexto({ message: String(_patronesData.error || "") }))}</p>
            <button class="retry-btn" data-action="retry-patrones">${ico("refresh", "ico-sm")}Reintentar</button>
          </div>`;
        return el.innerHTML;
      }

      // Convertir el Markdown de Claude a render enriquecido (tarjetas,
      // chips de métricas, pills de confianza, callouts). Ver renderPatronesMarkdown.
      const htmlContent = renderPatronesMarkdown(_patronesData.analisis);

      // Motor de Neto Mensual (ANM): visual de tarjetas/chips encima del texto IA.
      // Tolera ausencia del campo (clientes/análisis previos sin neto_mensual).
      const netoHtml = renderNetoMensual(_patronesData.neto_mensual);

      // Formato bonito de timestamp
      let fechaTxt = "—";
      if (_patronesData.timestamp > 0) {
        const fecha = new Date(_patronesData.timestamp * 1000);
        fechaTxt = fecha.toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      }

      el.innerHTML = `<h2 class="section-header">Patrones <span>IA</span></h2>
        <div class="explainer" style="margin-bottom:16px">
          Claude revisa tus apuestas resueltas y te dice en qué deportes, mercados, días y cuotas te va mejor o peor.
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div style="font-size:12px;color:var(--text-3)">Generado: <strong>${fechaTxt}</strong></div>
          <button class="retry-btn" data-action="force-patrones" style="margin:0;padding:6px 12px;font-size:12px;background:var(--card);border:1px solid var(--border);color:var(--text)">Nuevo análisis</button>
        </div>
        ${netoHtml}
        ${String(_patronesData.analisis || "").trim() || netoHtml ? `<div style="word-break:break-word">${htmlContent}</div>`
          : `<div class="empty">Este análisis no encontró ningún patrón. Prueba con «Nuevo análisis» o espera a tener más apuestas resueltas.</div>`}`;
      return el.innerHTML;
    }

    /* ── Tab: Capital ── */
    function renderCapital() {
      const c = DATA.capital, cm = DATA.capital_mes;
      if (!c) return '<div class="empty">Faltan datos</div>';

      // ── Semáforo de ventaja (EV/Kelly) — campos aditivos, tolera ausencia (INV-BIZ-12) ──
      let ventajaHtml = "";
      if (c.tiene_ventaja != null) {
        // 4 estados (INV-BIZ-46): el veredicto sale del IC95% del rendimiento por unidad apostada,
        // no del signo del edge — con ~300 apuestas el error típico es ±6 puntos y un +0.8% no es
        // distinguible de 0. Backend viejo (sin veredicto_ventaja) → cae al signo, como antes.
        const v = c.veredicto_ventaja || (c.tiene_ventaja ? "ventaja" : "pierde");
        const palette = {
          ventaja:       ["var(--win)",  "var(--win-bg)",  "Ventaja con buena muestra"],
          pierde:        ["var(--loss)", "var(--loss-bg)", "El sistema pierde"],
          sin_evidencia: ["var(--pend)", "var(--pend-bg)", "Sin evidencia todavía"],
          insuficiente:  ["var(--pend)", "var(--pend-bg)", "Muestra insuficiente"],
        };
        const [col, bg, titulo] = palette[v] || palette.sin_evidencia;
        const cuotaM = ((c.cuota_media_b ?? 0) + 1).toFixed(2);
        const edgeP = fmtp((c.edge_por_stake ?? 0) * 100);
        const ic = (c.edge_low != null && c.edge_high != null)
          ? `${fmtp(c.edge_low * 100)} a ${fmtp(c.edge_high * 100)}` : null;
        const base = `En las apuestas con cuota registrada aciertas el ${fmtp((c.winrate_p ?? 0) * 100)}; a esas cuotas (media ${cuotaM}) necesitas el ${fmtp((c.break_even_wr ?? 0) * 100)} para no perder.`;
        // INV-MINI-59: la cifra se llama por lo que es (acierto × cuota media, a 1u por pick) y dice por
        // qué no coincide con el ROI del Resumen, que usa los montos reales.
        const roiR = DATA?.resumen?.roi;
        const puente = roiR != null && Math.abs(roiR - (c.edge_por_stake ?? 0) * 100) >= 1
          ? ` Tu ROI con los montos reales es ${roiR > 0 ? "+" : ""}${fmtp(roiR)}; para el tamaño de apuesta se usa esta estimación, que no depende de cuánto pusiste en cada pick.` : "";
        // INV-MINI-58: una línea que se lee de un vistazo; el razonamiento completo, plegado.
        const resumenV = {
          ventaja: `Ventaja estimada a 1u por pick: <strong>${edgeP}</strong>. Con un cuarto de Kelly, apuesta <strong>${fmtp((c.kelly_cuarto ?? 0) * 100)}</strong> del capital en cada pick.`,
          pierde: `Ventaja estimada a 1u por pick: <strong>${edgeP}</strong>. Ningún capital arregla una ventaja negativa.`,
          insuficiente: `Con ${c.n_resueltas ?? "pocas"} apuestas resueltas todavía no se puede estimar.`,
        }[v] || `Ventaja estimada a 1u por pick: <strong>${edgeP}</strong>, pero aún no se distingue de cero: no subas la unidad por esta cifra.`;
        let detalle;
        if (v === "ventaja") {
          detalle = `Con tu acierto y la cuota media, apostando 1u a cada pick, la ventaja estimada es <strong>${edgeP}</strong>${ic ? ` (de ${ic} con un 95 % de confianza, todo por encima de cero)` : ""}.${puente} ${base} Con un cuarto de Kelly (la cuarta parte de lo que da la fórmula de Kelly: crece algo menos y sufre mucho menos) tocaría apostar <strong>${fmtp((c.kelly_cuarto ?? 0) * 100)}</strong> del capital en cada pick.`;
        } else if (v === "pierde") {
          detalle = `Con tu acierto y la cuota media, apostando 1u a cada pick, la ventaja estimada es <strong>${edgeP}</strong>${ic ? ` (de ${ic} con un 95 % de confianza, todo por debajo de cero)` : ""}.${puente} ${base} Kelly sale en 0 o menos: ningún capital arregla una ventaja negativa, solo cambia lo rápido que llega la ruina. Lo primero es acertar más o entrar con otra cuota.`;
        } else if (v === "insuficiente") {
          detalle = `Con ${c.n_resueltas ?? "pocas"} apuestas resueltas (menos de 10) no se puede estimar la ventaja. ${base}`;
        } else {
          detalle = `La ventaja estimada a 1u por pick es <strong>${edgeP}</strong>${ic ? `, pero con ${c.n_resueltas ?? "estas"} apuestas el margen va de ${ic}` : ""}: no se distingue de cero. Todavía no hay base para decir que el sistema gana ni que pierde; no subas la unidad por esta cifra. ${base}`;
        }
        ventajaHtml = `
    <div class="card verdict-card" style="margin-bottom:10px">
      <div class="card-head"><div class="card-title" role="heading" aria-level="3"><i class="verdict-mark" style="background:${col}" aria-hidden="true"></i>${titulo}</div><span class="card-meta">${edgeP} por unidad</span></div>
      <div class="card-text">${resumenV}</div>
      <details class="ed-fold cap-fold"><summary>Por qué</summary><p class="cap-fold-txt">${detalle}</p></details>
    </div>`;
      }

      // ── Capital (INV-MINI-53): UNA cifra principal; el resto, plegado en «Cómo se calcula».
      // Cifras neutras en tiza: verde/rojo/ámbar son solo ganada/perdida/pendiente (INV-MINI-51).
      const fila = (lbl, val) => `<div class="cap-row"><span>${lbl}</span><span class="cap-row-v">${val}</span></div>`;
      const hayRobusto = c.capital_minimo_robusto != null;
      const avisoMuestra = (hayRobusto && c.muestra_suficiente === false) ? `
    <div class="bt-alert bt-alert-amber" style="margin:0 0 10px">
      <div><strong>Muestra baja</strong> (${c.n_resueltas ?? 0} resueltas, menos de 30): la cifra y la racha esperada son orientativas hasta que haya más historial.</div>
    </div>` : "";
      const heroHtml = hayRobusto ? `
    <div class="card" style="margin-bottom:10px">
      <div class="card-title" role="heading" aria-level="3">Capital recomendado</div>
      <div class="capital-hero" style="padding:10px 0 6px">
        <div class="capital-amount">${fmt(c.capital_comodo_robusto)}</div>${eqLine(c.capital_comodo_robusto)}
        <div class="capital-sub">Con esto aguantas la peor racha que sale en 99 de cada 100 simulaciones de tu historial.</div>
      </div>
      <div class="cap-rows">
        ${fila("Peor racha esperada", c.peor_racha_esperada != null ? `${_pl(c.peor_racha_esperada, "apuesta perdida", "apuestas perdidas")} seguidas` : "—")}
        ${fila("Apuestas a la vez que soporta", c.simultaneas_max_capital ?? "—")}
      </div>
    </div>` : `
    <div class="card" style="margin-bottom:10px">
      <div class="card-title" role="heading" aria-level="3">Capital recomendado</div>
      <div class="capital-hero" style="padding:10px 0 6px">
        <div class="capital-amount">${fmt(c.capital_comodo)}</div>${eqLine(c.capital_comodo)}
        <div class="capital-sub">Tu peor caída real con un 50 % de colchón: para seguir al tipster con poco riesgo de ruina.</div>
      </div>
    </div>`;

      const robustoDet = hayRobusto ? `
      <div class="mini-head">Simulación (Monte Carlo)</div>
      <div class="cap-rows">
        ${fila("Capital mínimo", fmt(c.capital_minimo_robusto))}
        ${fila("Caída en 1 de cada 20 simulaciones (p95)", fmt(c.drawdown_p95))}
        ${fila("+ Lo que tienes en juego ahora", fmt(c.exp_maxima))}
      </div>` : "";
      const simpleDet = `
      <div class="mini-head">Modelo simple${hayRobusto ? "" : " (el de arriba)"}</div>
      <div class="cap-rows">
        ${hayRobusto ? fila("Capital cómodo (mínimo × 1.5)", fmt(c.capital_comodo)) : ""}
        ${fila("Capital mínimo", fmt(c.capital_minimo))}
        ${c.exp_maxima != null ? fila("Máximo en juego a la vez", fmt(c.exp_maxima)) : ""}
        ${c.drawdown_racha != null ? fila(`Caída de la peor racha (${c.peor_racha} × ${fmt(c.monto_racha_prom ?? c.monto_promedio)})`, fmt(c.drawdown_racha)) : ""}
        ${fila("Peor caída real", fmt(c.drawdown_maximo ?? 0))}
      </div>
      <div class="cap-grid" style="margin-top:10px">
        <div class="cap-stat"><div class="cap-stat-val">${c.max_simultaneas}</div><div class="cap-stat-lbl">Máx. simultáneas</div></div>
        <div class="cap-stat"><div class="cap-stat-val">${(c.promedio_dia ?? 0).toFixed(1)}</div><div class="cap-stat-lbl">Apuestas al día</div></div>
        <div class="cap-stat"><div class="cap-stat-val">${c.peor_racha}</div><div class="cap-stat-lbl">Peor racha</div></div>
        <div class="cap-stat"><div class="cap-stat-val">${fmt(c.monto_promedio)}</div><div class="cap-stat-lbl">Monto medio</div></div>
        <div class="cap-stat"><div class="cap-stat-val">${c.total_apuestas}</div><div class="cap-stat-lbl">Apuestas</div></div>
      </div>`;
      const mesDet = cm ? `
      <div class="mini-head">Solo este mes</div>
      <div class="cap-rows">
        ${fila("Capital cómodo", fmt(cm.capital_comodo))}
        ${fila("Capital mínimo", fmt(cm.capital_minimo))}
        ${fila("Máx. simultáneas", cm.max_simultaneas)}
        ${fila("Apuestas al día", (cm.promedio_dia ?? 0).toFixed(1))}
        ${fila("Peor racha", cm.peor_racha)}
      </div>` : "";

      return `<h2 class="section-header">Riesgo del <span>capital</span></h2>
    ${heroHtml}
    ${avisoMuestra}
    ${ventajaHtml}
    <details class="ed-fold cap-fold">
      <summary>Cómo se calcula</summary>
      <p class="cap-fold-txt">${hayRobusto ? "La cifra de arriba sale de simular tus resultados reales miles de veces: toma la caída del peor 1 % de los casos y le suma lo que tienes en juego ahora. " : ""}El modelo simple toma lo mayor entre tu máximo en juego a la vez, la caída de tu peor racha y tu peor caída real${hayRobusto ? ", y le suma un 50 %" : ""}.${c.tiene_ventaja != null ? " Sin ventaja, ningún capital evita la ruina a largo plazo." : ""}</p>
      ${robustoDet}
      ${simpleDet}
      ${mesDet}
    </details>`;
    }

    /* ── Tab: Simulador "what-if" (backtesting) — INV-MINI-26 ──────────────────
       Presentación pura (INV-MINI-02): arma los filtros, llama POST /api/backtest
       (el cálculo vive en analytics.simular_backtest, INV-BIZ-14) y pinta KPIs +
       curva del capital. Sin eventos inline (INV-MINI-13); todo por delegación. ── */
    const _BT_DIAS = [["Lun", 0], ["Mar", 1], ["Mié", 2], ["Jue", 3], ["Vie", 4], ["Sáb", 5], ["Dom", 6]];
    // Compounding Tracker (B9): a diferencia del Simulador (_bt, what-if con
    // filtros), este SIEMPRE corre sobre TODO el historial sin filtrar — es un
    // tracker de bankroll real, no un análisis exploratorio. Reusa el mismo motor
    // (POST /api/backtest, modo_stake="porcentaje") con el stake_cap nuevo (A2).
    // Bank y stakes en unidades (INV-MINI-43): 100u de bank, 2u fijas, tope 1000u.
    let _ct = { bank_inicial: "100", pct: "5", cap: 1000, res: null, loading: false };

    let _bt = {
      bank_inicial: "100", modo: "fijo", stake_valor: "2",
      cuota_min: "", cuota_max: "", date_from: "", date_to: "",
      sel: { deportes: new Set(), tipos: new Set(), dias: new Set() },
      // Modo "en contra" (fade / anti-tipster, INV-BIZ-25): apostar lo CONTRARIO
      // de cada análisis. `margen` = vig del mercado con el que se deriva la cuota
      // del otro lado; `incluir_nb` fuerza también los mercados no binarios.
      contra: false, margen: "5", incluir_nb: false,
      res: null, base: null, dir: null, search: null, loading: false, searching: false,
    };

    function btSetModo(m) {
      _bt.modo = (m === "porcentaje") ? "porcentaje" : "fijo";
      haptic("select");
      document.querySelectorAll("[data-bt-modo]").forEach(b =>
        b.classList.toggle("active", b.dataset.btModo === _bt.modo));
      const lbl = document.getElementById("btStakeLabel");
      const suf = document.getElementById("btStakeSuffix");
      if (lbl) lbl.textContent = _bt.modo === "porcentaje" ? "% del capital por apuesta" : "Unidades fijas por apuesta";
      if (suf) suf.textContent = _bt.modo === "porcentaje" ? "%" : "u";
    }
    /* Lado de la apuesta: "favor" (seguir al tipster) o "contra" (fade). Solo
       muestra/oculta el bloque de opciones — no re-renderiza la pestaña, para no
       perder los resultados ya pintados. */
    function btSetLado(l) {
      _bt.contra = (l === "contra");
      haptic("select");
      document.querySelectorAll("[data-bt-lado]").forEach(b =>
        b.classList.toggle("active", (b.dataset.btLado === "contra") === _bt.contra));
      const box = document.getElementById("btContraBox");
      if (box) box.style.display = _bt.contra ? "" : "none";
      const nota = document.getElementById("btSearchNota");
      if (nota) nota.style.display = _bt.contra ? "" : "none";
    }
    function btToggleNB() {
      _bt.incluir_nb = !_bt.incluir_nb;
      haptic("select");
      const b = document.querySelector("[data-bt-nb]");
      if (b) b.classList.toggle("active", _bt.incluir_nb);
    }
    function btToggle(group, value) {
      const set = _bt.sel[group];
      if (!set) return;
      const key = (group === "dias") ? parseInt(value, 10) : value;
      if (set.has(key)) set.delete(key); else set.add(key);
      haptic("select");
      const chip = document.querySelector(`[data-bt-toggle="${group}"][data-bt-value="${CSS.escape(value)}"]`);
      if (chip) chip.classList.toggle("active", set.has(key));
    }
    function btReset() {
      _bt.sel = { deportes: new Set(), tipos: new Set(), dias: new Set() };
      _bt.cuota_min = ""; _bt.cuota_max = ""; _bt.date_from = ""; _bt.date_to = "";
      _bt.res = null; _bt.base = null; _bt.dir = null; _bt.search = null;
      haptic("light");
      destroyChart("bt");
      const sec = document.getElementById("backtest");
      if (sec) sec.innerHTML = renderBacktest();
    }

    function renderBacktest() {
      if (!DATA?.apuestas?.length) return `<h2 class="section-header">Simulador</h2><div class="card empty-start"><p>Aquí podrás probar qué habría pasado si solo hubieras apostado a ciertos deportes, tipos o cuotas. Necesitas apuestas resueltas para empezar.</p><button class="pill-btn primary" data-action="new-bet">${ico("plus", "ico-sm")}Registrar una apuesta</button></div>`;
      const deportes = [...new Set(DATA.apuestas.map(a => (a.deporte || "").trim()).filter(Boolean))].sort();
      // Tipos = CATEGORÍAS canónicas (Moneyline, Handicap, Total O/U…), no la variante
      // cruda con equipo/línea: reusa normalizaTipo (gemelo JS de _normalizar_tipo,
      // INV-XCUT-02/07). El backend filtra por la misma categoría normalizada.
      const tipos = [...new Set(DATA.apuestas.map(a => tipoDe(a)).filter(Boolean))].sort();
      const chip = (group, label, value, active) =>
        `<button class="bt-chip${active ? " active" : ""}" data-bt-toggle="${group}" data-bt-value="${esc(value)}" aria-pressed="${active ? "true" : "false"}">${esc(label)}</button>`;
      const depChips = deportes.map(d => chip("deportes", d, d, _bt.sel.deportes.has(d))).join("");
      const tipoChips = tipos.map(t => chip("tipos", tipoNombre(t), t, _bt.sel.tipos.has(t))).join("");
      const diaChips = _BT_DIAS.map(([lbl, n]) => chip("dias", lbl, String(n), _bt.sel.dias.has(n))).join("");
      const sufijo = _bt.modo === "porcentaje" ? "%" : "u";
      const stakeLbl = _bt.modo === "porcentaje" ? "% del capital por apuesta" : "Unidades fijas por apuesta";
      // INV-MINI-57: los filtros van plegados; se abren solos si ya hay alguno puesto.
      const btFiltrosActivos = _bt.sel.deportes.size + _bt.sel.tipos.size + _bt.sel.dias.size
        + [_bt.cuota_min, _bt.cuota_max, _bt.date_from, _bt.date_to].filter(v => String(v ?? "").trim()).length;

      return `<h2 class="section-header">Simulador <span>¿y si…?</span></h2>
    <div class="explainer" style="margin-bottom:14px">
      Repite tu historial apostando <strong>solo</strong> a lo que filtres, con tu capital y tu tamaño de apuesta. Las pendientes no entran.
    </div>

    <div class="card" style="margin-bottom:12px">
      <div class="card-title" role="heading" aria-level="3">Parámetros</div>
      <div class="bt-form">
        <label class="bt-field"><span>Capital inicial</span>
          <div class="bt-input-wrap"><input class="bt-input" type="text" inputmode="decimal" data-bt-input="bank_inicial" value="${esc(_bt.bank_inicial)}"><span class="bt-prefix">u</span></div>
        </label>
        <label class="bt-field"><span id="btStakeLabel">${stakeLbl}</span>
          <div class="bt-input-wrap"><input class="bt-input" type="text" inputmode="decimal" data-bt-input="stake_valor" value="${esc(_bt.stake_valor)}"><span class="bt-prefix" id="btStakeSuffix">${sufijo}</span></div>
        </label>
      </div>
      <div class="bt-modo-row">
        <button class="bt-chip${_bt.modo === "fijo" ? " active" : ""}" data-bt-modo="fijo">Unidades fijas</button>
        <button class="bt-chip${_bt.modo === "porcentaje" ? " active" : ""}" data-bt-modo="porcentaje">% del capital</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:12px">
      <div class="card-title" role="heading" aria-level="3">Lado de la apuesta</div>
      <div class="bt-modo-row" style="margin-top:0">
        <button class="bt-chip${!_bt.contra ? " active" : ""}" data-bt-lado="favor">A favor</button>
        <button class="bt-chip${_bt.contra ? " active" : ""}" data-bt-lado="contra">En contra</button>
      </div>
      <div id="btContraBox" style="${_bt.contra ? "" : "display:none"}">
        <div class="bt-alert bt-alert-muted">
          <strong>Modo fade:</strong> apuesta lo <strong>contrario</strong> de cada análisis (si el pick era <em>Over 1.5</em>, se simula <em>Under 1.5</em>). Gana lo que el análisis perdía y pierde lo que ganaba — pero <strong>a la cuota del otro lado</strong>, que también lleva la comisión de la casa. Por eso ir en contra de un tipster perdedor <strong>no</strong> garantiza ganar.
        </div>
        <div class="bt-form" style="margin-top:12px">
          <label class="bt-field"><span>Margen de la casa (vig)</span>
            <div class="bt-input-wrap"><span class="bt-prefix">%</span><input class="bt-input" type="text" inputmode="decimal" placeholder="5" data-bt-input="margen" value="${esc(_bt.margen)}"></div>
          </label>
        </div>
        <div class="bt-chips" style="margin-top:10px">
          <button class="bt-chip${_bt.incluir_nb ? " active" : ""}" data-bt-nb="1">Incluir mercados no binarios (aprox.)</button>
        </div>
        <div style="font-size:12px;color:var(--text-3);margin-top:8px;line-height:1.5">
          La cuota contraria se deriva de la del análisis: <strong>1 / (1 + margen − 1/cuota)</strong>. Con 0% sale el espejo teórico sin comisión (irreal); 4–6% es lo típico en un mercado de dos salidas.
          Por defecto solo se invierten los mercados <strong>binarios</strong> (over/under, BTTS, hándicap asiático, ganador sin empate…), donde "lo contrario" es una apuesta que existía de verdad. Un 1X2 con empate, un marcador exacto o un parlay no tienen contraria única: quedan fuera salvo que actives la casilla.
        </div>
      </div>
    </div>

    <details class="card bt-fold" style="margin-bottom:12px"${btFiltrosActivos ? " open" : ""}>
      <summary class="card-title"><span>Filtros <span class="band-hint">${btFiltrosActivos ? `(${btFiltrosActivos} ${btFiltrosActivos === 1 ? "activo" : "activos"})` : "(sin marcar, entra todo)"}</span></span></summary>
      ${deportes.length ? `<div class="bt-flbl">Deporte</div><div class="bt-chips">${depChips}</div>` : ""}
      ${tipos.length ? `<div class="bt-flbl">Tipo de apuesta</div><div class="bt-chips">${tipoChips}</div>` : ""}
      <div class="bt-flbl">Día de la semana</div><div class="bt-chips">${diaChips}</div>
      <div class="bt-form" style="margin-top:12px">
        <label class="bt-field"><span>Cuota mínima</span><input class="bt-input" type="text" inputmode="decimal" placeholder="ej. 1.50" data-bt-input="cuota_min" value="${esc(_bt.cuota_min)}"></label>
        <label class="bt-field"><span>Cuota máxima</span><input class="bt-input" type="text" inputmode="decimal" placeholder="ej. 2.50" data-bt-input="cuota_max" value="${esc(_bt.cuota_max)}"></label>
        <label class="bt-field"><span>Desde</span><input class="bt-input" type="date" data-bt-input="date_from" value="${esc(_bt.date_from)}"></label>
        <label class="bt-field"><span>Hasta</span><input class="bt-input" type="date" data-bt-input="date_to" value="${esc(_bt.date_to)}"></label>
      </div>
    </details>

    <div class="bt-actions">
      <button class="bt-run" data-action="bt-run">Simular</button>
      <button class="bt-reset" data-action="bt-reset">Limpiar</button>
    </div>

    <div id="btResults">${_bt.res ? btRenderResults() : ""}</div>

    <button class="bt-search-btn" data-action="bt-search">Buscar el mejor filtro automáticamente</button>
    <div id="btSearchNota" class="bt-alert bt-alert-muted" style="${_bt.contra ? "" : "display:none"}">El buscador rankea filtros por su rendimiento <strong>a favor</strong>. Al pulsar "Aplicar" con el modo En contra activo, el simulador correrá ese filtro <strong>en contra</strong>.</div>
    <div id="btSearch">${_bt.search ? btRenderSearch() : ""}</div>`;
    }

    /* ── Cara a cara "a favor vs en contra" (INV-BIZ-25) ──────────────────────
       El bot devuelve `directo` = la MISMA simulación siguiendo al tipster sobre
       exactamente el mismo conjunto de apuestas invertibles, así que la
       comparación es manzana con manzana. Aditivo: sin `directo` no se pinta. ── */
    function btRenderCaraACara() {
      const r = _bt.res, d = _bt.dir;
      if (!r || !d || !r.contrario?.activo) return "";
      const col = n => (n >= 0 ? "var(--win)" : "var(--loss)");
      const gana = r.neto > d.neto ? "en contra" : (d.neto > r.neto ? "a favor" : "empate");
      const veredicto = gana === "empate"
        ? "Ambos lados acaban igual."
        : (gana === "en contra"
          ? `Con este subconjunto, <strong>ir en contra habría rendido más</strong> (${fmts(r.neto - d.neto)} de diferencia).`
          : `Con este subconjunto, <strong>seguir los análisis habría rendido más</strong> (${fmts(d.neto - r.neto)} de diferencia).`);
      return `
    <div class="card" style="margin-bottom:12px">
      <div class="card-title" role="heading" aria-level="3">A favor vs en contra <span style="font-weight:500;color:var(--text-3);font-size:12px">(mismas ${_pl(r.n_apuestas, "apuesta", "apuestas")})</span></div>
      <div class="bt-cmp" style="margin-bottom:0">
        <div class="bt-cmp-row"><span>Siguiendo los análisis</span><strong style="color:${col(d.neto)}">${fmts(d.neto)} · ${fmtp(d.roi)} ROI · ${fmtp(d.winrate * 100)} acierto</strong></div>
        <div class="bt-cmp-row"><span>Apostando en contra</span><strong style="color:${col(r.neto)}">${fmts(r.neto)} · ${fmtp(r.roi)} ROI · ${fmtp(r.winrate * 100)} acierto</strong></div>
      </div>
      <div style="font-size:12px;color:var(--text-3);margin-top:10px;line-height:1.5">
        ${veredicto} Los dos netos <strong>no</strong> son opuestos exactos: la casa se queda su margen (${fmtp(r.contrario.margen_pct)}) en cada lado, así que la suma de ambos es negativa. Ese es justo el motivo por el que fadear a un tipster perdedor no es dinero gratis.
      </div>
    </div>`;
    }

    function btRenderResults() {
      const r = _bt.res, b = _bt.base;
      if (!r) return "";
      const wrPct = (r.winrate * 100), wlow = (r.wilson_low * 100), whigh = (r.wilson_high * 100);
      const netoCls = r.neto >= 0 ? "var(--win)" : "var(--loss)";

      let avisos = "";
      if (r.quiebra) {
        const fq = r.fecha_quiebra ? ` el ${esc(r.fecha_quiebra)}` : "";
        const om = r.apuestas_omitidas
          ? ` <strong>${r.apuestas_omitidas} apuesta(s) posteriores —incluidas las nuevas— no se simularon.</strong>`
          : "";
        avisos += `<div class="bt-alert bt-alert-red"><strong>Quiebra${fq}:</strong> el capital llegó a 0u y la simulación se detuvo ahí.${om} Sube el capital inicial o apuesta menos para recorrer el historial completo.</div>`;
      }
      if (r.stake_insostenible) {
        const fc = r.fecha_corte ? ` el ${esc(r.fecha_corte)}` : "";
        const om = r.apuestas_omitidas
          ? ` <strong>${r.apuestas_omitidas} apuesta(s) posteriores no se simularon.</strong>`
          : "";
        avisos += `<div class="bt-alert bt-alert-red"><strong>Monto fijo insostenible${fc}:</strong> el capital cayó a ${fmt(r.bank_final)}, por debajo del monto fijo de ${fmt(parseFloat(_bt.stake_valor) || 0)} por apuesta. No puedes seguir apostando ese monto, así que la simulación se detuvo ahí.${om} Baja el monto fijo o sube el capital inicial.</div>`;
      }
      if (!r.muestra_suficiente) {
        avisos += `<div class="bt-alert bt-alert-amber"><strong>Muestra baja</strong> (${r.n_resueltas} apuestas resueltas &lt; 30). El ROI y el winrate de este subconjunto son <strong>orientativos</strong>: filtrar el pasado buscando lo que "habría funcionado" es <em>data-mining</em> y no garantiza resultados futuros.</div>`;
      }
      if (r.excluidas_sin_cuota > 0) {
        avisos += `<div class="bt-alert bt-alert-muted">${r.excluidas_sin_cuota} apuesta(s) sin cuota válida quedaron fuera (no se puede recalcular su ganancia).</div>`;
      }
      // Modo "en contra" (INV-BIZ-25): qué se invirtió y qué quedó fuera. El bot
      // manda `contrario` en cada resultado; se tolera ausente (bot sin desplegar).
      const ct = r.contrario;
      const fade = !!(ct && ct.activo);
      if (fade) {
        const fuera = [];
        if (ct.descartadas_no_binarias) fuera.push(`${ct.descartadas_no_binarias} de mercado no binario (1X2 con empate, marcador exacto, parlay…)`);
        if (ct.descartadas_sin_contraria) fuera.push(`${ct.descartadas_sin_contraria} sin contraria apostable (cuota demasiado alta)`);
        avisos += `<div class="bt-alert bt-alert-muted"><strong>Apostando en contra</strong> de ${ct.invertidas} análisis, con un margen de casa del ${fmtp(ct.margen_pct)}: cuota media ${(ct.cuota_media_original ?? 0).toFixed(2)} en el pick original → <strong>${(ct.cuota_media_contraria ?? 0).toFixed(2)}</strong> en la contraria.${fuera.length ? ` Quedaron fuera ${fuera.join(" y ")}.` : ""}${ct.no_binarias_incluidas ? ` <strong>${ct.no_binarias_incluidas}</strong> no binaria(s) se invirtieron igualmente (aproximación).` : ""}</div>`;
      }

      const cmpLbl = fade ? ["En contra (tu filtro)", "En contra (todo el historial)"] : ["Con tu filtro", "Apostando todo"];
      const cmp = b ? `
    <div class="bt-cmp">
      <div class="bt-cmp-row"><span>${cmpLbl[0]}</span><strong style="color:${r.neto >= 0 ? "var(--win)" : "var(--loss)"}">${fmts(r.neto)} · ${fmtp(r.roi)} ROI</strong></div>
      <div class="bt-cmp-row"><span>${cmpLbl[1]}</span><strong style="color:${b.neto >= 0 ? "var(--win)" : "var(--loss)"}">${fmts(b.neto)} · ${fmtp(b.roi)} ROI</strong></div>
    </div>` : "";

      return `
    ${btRenderCaraACara()}
    <div class="card" style="margin-bottom:12px">
      <div class="capital-hero" style="padding:6px 0 10px">
        <div class="capital-label">${fade ? "Capital final apostando EN CONTRA" : "Capital final"} (desde ${fmt(r.bank_inicial)})</div>
        <div class="capital-amount" style="color:${netoCls}">${fmt(r.bank_final)}</div>
        <div class="capital-sub" style="color:${netoCls}">${fmts(r.neto)} neto · ${fmtp(r.roi)} ROI</div>
      </div>
      ${avisos}
      <div class="cap-grid" style="margin-top:6px">
        <div class="cap-stat"><div class="cap-stat-val">${r.n_apuestas}</div><div class="cap-stat-lbl">Apuestas simuladas</div></div>
        <div class="cap-stat"><div class="cap-stat-val">${fmtp(wrPct)}</div><div class="cap-stat-lbl">% acierto (${r.wins}–${r.losses})</div></div>
        <div class="cap-stat"><div class="cap-stat-val red">${fmt(r.drawdown_max)}</div><div class="cap-stat-lbl">Peor caída (${fmtp(r.drawdown_pct)})</div></div>
        <div class="cap-stat"><div class="cap-stat-val red">${r.racha_max_perdedora}</div><div class="cap-stat-lbl">Peor racha perdedora</div></div>
        ${r.capital_simultaneo_max != null ? `<div class="cap-stat"><div class="cap-stat-val">${fmt(r.capital_simultaneo_max)}</div><div class="cap-stat-lbl">Capital máx. en simultáneo</div></div>` : ""}
        ${r.simultaneas_max != null ? `<div class="cap-stat"><div class="cap-stat-val">${r.simultaneas_max}</div><div class="cap-stat-lbl">Apuestas vivas a la vez (máx)</div></div>` : ""}
      </div>
      <div style="font-size:12px;color:var(--text-3);margin-top:8px;text-align:center">El acierto real está entre ${fmtp(wlow)} y ${fmtp(whigh)} con un 95 % de confianza</div>
      ${r.capital_simultaneo_max != null ? `<div style="font-size:12px;color:var(--text-3);margin-top:6px;text-align:center"><strong>Capital máx. en simultáneo</strong>: el dinero máximo que necesitaste tener disponible a la vez (apuestas vivas al mismo tiempo, desde que registras hasta que se resuelve el partido) para cubrir esta simulación con ese tamaño de apuesta.</div>` : ""}
    </div>

    ${cmp}

    ${btRenderMensual()}

    <div class="card">
      <div class="card-title" role="heading" aria-level="3">Evolución del capital</div>
      <div class="chart-wrap-tall"><canvas id="chartBt"></canvas></div>
    </div>`;
    }

    /* ── Neto por mes + pico neto (high-water) de la simulación — consume los
       campos aditivos pico_neto/desglose_mensual/mejor_mes/peor_mes de
       /api/backtest (INV-BIZ-14). Presentación pura: reusa las clases nm- y
       capital- existentes (sin CSS nuevo), todo por esc(), sin eventos inline.
       Tolera la ausencia de los campos (bot sin desplegar) → "". ── */
    const _BT_MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    function btMesLbl(m) {
      if (!m || m === "—") return "Sin fecha";
      const [y, mo] = String(m).split("-");
      const i = parseInt(mo, 10) - 1;
      return (_BT_MES[i] || mo) + " " + y;
    }
    function btRenderMensual() {
      const r = _bt.res;
      if (!r || !Array.isArray(r.desglose_mensual) || !r.desglose_mensual.length) return "";
      const col = n => (Number(n) >= 0 ? "var(--win)" : "var(--loss)");
      const mm = r.mejor_mes, pm = r.peor_mes;

      const cards = r.desglose_mensual.map(d => `
      <div class="nm-card">
        <div class="nm-card-head">
          <span class="nm-mes">${esc(btMesLbl(d.mes))}</span>
          <span class="nm-neto ${d.pico_neto_mes >= 0 ? "pos" : "neg"}">${fmts(d.pico_neto_mes)}<small class="nm-neto-tag">pico</small></span>
        </div>
        <div class="nm-dims">
          <span class="nm-dim">P/L mes <b style="color:${col(d.pl)}">${fmts(d.pl)}</b></span>
          <span class="nm-dim">Cierre <b style="color:${col(d.neto_fin)}">${fmts(d.neto_fin)}</b></span>
          <span class="nm-dim">${d.n} bet${d.n !== 1 ? "s" : ""}</span>
        </div>
      </div>`).join("");

      const hero = `
      <div class="capital-hero" style="padding:6px 0 10px">
        <div class="capital-label">Máximo neto alcanzado${r.pico_neto_fecha ? ` (${esc(r.pico_neto_fecha)})` : ""}</div>
        <div class="capital-amount" style="color:${col(r.pico_neto)}">${fmts(r.pico_neto)}</div>
        <div class="capital-sub">el punto más alto que tocó el capital en toda la simulación${r.pico_neto_i ? ` · apuesta #${r.pico_neto_i}` : ""}</div>
      </div>`;

      const resumen = `
      <div class="nm-resumen">
        <div class="nm-stat">
          <span class="nm-stat-k">Mejor mes (por pico)</span>
          <span class="nm-stat-v ${mm && mm.pico_neto_mes >= 0 ? "pos" : ""}">${mm ? esc(btMesLbl(mm.mes)) + " · " + fmts(mm.pico_neto_mes) : "—"}</span>
        </div>
        <div class="nm-stat">
          <span class="nm-stat-k">Peor mes (por P/L)</span>
          <span class="nm-stat-v ${pm && pm.pl >= 0 ? "pos" : "neg"}">${pm ? esc(btMesLbl(pm.mes)) + " · " + fmts(pm.pl) : "—"}</span>
        </div>
      </div>`;

      return `
    <div class="card" style="margin-bottom:12px">
      <div class="card-title" role="heading" aria-level="3">Neto por mes <span style="font-weight:500;color:var(--text-3);font-size:12px">(de esta simulación)</span></div>
      ${hero}
      ${resumen}
      <div class="nm-grid" style="margin-top:10px">${cards}</div>
      <div style="font-size:12px;color:var(--text-3);margin-top:8px;text-align:center"><strong>Pico</strong> = mayor neto acumulado que tocó el capital dentro del mes · <strong>P/L mes</strong> = ganancia/pérdida del propio mes · <strong>Cierre</strong> = neto acumulado al terminar el mes.</div>
    </div>`;
    }

    function makeChartBacktest() {
      const c = document.getElementById("chartBt");
      if (!c || !_bt.res || typeof Chart === "undefined") return;
      destroyChart("bt");
      const fade = !!_bt.res.contrario?.activo;
      const r = _bt.res.curva || [], b = _bt.base ? (_bt.base.curva || []) : [];
      const d = (fade && _bt.dir) ? (_bt.dir.curva || []) : [];
      const n = Math.max(r.length, b.length, d.length);
      const labels = Array.from({ length: n }, (_, i) => i === 0 ? "Inicio" : `#${i}`);
      const datasets = [{
        label: fade ? "En contra (tu filtro)" : "Con filtro", data: r.map(p => p.bank),
        borderColor: cssVar("--text"), backgroundColor: cFill("--text"),
        borderWidth: 2, pointRadius: 0, fill: true, tension: 0.25,
      }];
      // En modo fade la curva "a favor" sobre el MISMO set es la comparación útil.
      if (d.length) datasets.push({
        label: "A favor (mismas apuestas)", data: d.map(p => p.bank),
        borderColor: cssVar("--text-2"), borderWidth: 2, borderDash: [2, 3], pointRadius: 0, fill: false, tension: 0.25,
      });
      if (b.length) datasets.push({
        label: fade ? "En contra (todo)" : "Todo el historial", data: b.map(p => p.bank),
        borderColor: cssVar("--text-3"), borderWidth: 1.5, borderDash: [5, 4],
        pointRadius: 0, fill: false, tension: 0.25,
      });
      charts.bt = new Chart(c, {
        type: "line", data: { labels, datasets },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: true, labels: { font: { size: 12, family: CHART_FONT }, usePointStyle: true, pointStyle: "line", boxWidth: 18, padding: 10, color: cssVar("--text-2") } },
            tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmt(ctx.parsed.y)}` } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { display: false } },
            y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: axisM, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } },
          },
        },
      });
    }

    // INV-MINI-60: los errores del simulador y del interés compuesto van bajo el campo (o bajo el
    // botón si no son de un campo), como en el formulario de apuestas; antes, un alert() nativo.
    function _formErr(secId, attr, msg, key, anclaSel) {
      const sec = document.getElementById(secId);
      if (!sec) return;
      sec.querySelectorAll(".bt-err").forEach(e => e.remove());
      sec.querySelectorAll(`[${attr}][aria-invalid="true"]`).forEach(e => { e.removeAttribute("aria-invalid"); e.removeAttribute("aria-describedby"); });
      if (!msg) return;
      const m = document.createElement("p");
      m.className = "m-field-err bt-err"; m.id = `${secId}Err`; m.setAttribute("role", "alert"); m.textContent = msg;
      const inp = key ? sec.querySelector(`[${attr}="${key}"]`) : null;
      if (inp && inp.offsetParent !== null) {
        inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", m.id);
        (inp.closest(".bt-input-wrap") || inp).insertAdjacentElement("afterend", m);
        inp.focus({ preventScroll: false });
      } else {
        const ancla = sec.querySelector(anclaSel);
        if (ancla) ancla.insertAdjacentElement("afterend", m); else sec.prepend(m);
        m.scrollIntoView({ block: "nearest" });
      }
    }
    function _btValida(bank, stake, errEl) {
      if (!(bank > 0)) { errEl("El capital inicial debe ser mayor que 0.", "bank_inicial"); return false; }
      if (!(stake > 0)) { errEl("Lo que apuestas en cada pick debe ser mayor que 0.", "stake_valor"); return false; }
      if (_bt.modo === "porcentaje" && stake > 100) { errEl("En % del capital, lo que apuestas en cada pick no puede pasar del 100 %.", "stake_valor"); return false; }
      if (_bt.modo === "fijo" && stake > bank) { errEl("El monto fijo de apuesta no puede ser mayor que el capital inicial.", "stake_valor"); return false; }
      return true;
    }
    async function runBacktest() {
      if (_bt.loading) return;
      const bank = parseFloat(_bt.bank_inicial), stake = parseFloat(_bt.stake_valor);
      const errEl = (msg, key) => _formErr("backtest", "data-bt-input", msg, key, ".bt-actions");
      errEl("");
      if (!_btValida(bank, stake, errEl)) return;

      const filtros = {};
      if (_bt.date_from) filtros.date_from = _bt.date_from;
      if (_bt.date_to) filtros.date_to = _bt.date_to;
      if (_bt.sel.dias.size) filtros.dias_semana = [..._bt.sel.dias];
      if (_bt.sel.deportes.size) filtros.deportes = [..._bt.sel.deportes];
      if (_bt.sel.tipos.size) filtros.tipos = [..._bt.sel.tipos];
      const cmin = parseFloat(_bt.cuota_min), cmax = parseFloat(_bt.cuota_max);
      if (!isNaN(cmin)) filtros.cuota_min = cmin;
      if (!isNaN(cmax)) filtros.cuota_max = cmax;

      const payload = { bank_inicial: bank, modo_stake: _bt.modo, stake_valor: stake, filtros };
      if (_bt.contra) {
        const margen = parseFloat(_bt.margen);
        if (isNaN(margen) || margen < 0 || margen > 20) { errEl("El margen de la casa debe estar entre 0 y 20 %.", "margen"); return; }
        payload.contrario = { activo: true, margen_pct: margen, incluir_no_binarias: !!_bt.incluir_nb };
      }
      const btn = document.querySelector("[data-action='bt-run']");
      const orig = btn ? btn.textContent : "";
      _bt.loading = true;
      if (btn) { btn.disabled = true; btn.textContent = "Simulando…"; }
      haptic("light");
      try {
        const resp = await fetch(`${API_URL}/api/backtest`, { method: "POST", headers: apiHeaders(), body: JSON.stringify(payload) });
        const j = await safeJson(resp);
        if (!resp.ok || j.error) throw new Error(j.error || `Error ${resp.status}`);
        _bt.res = j.resultado; _bt.base = j.baseline; _bt.dir = j.directo || null;
        const box = document.getElementById("btResults");
        if (box) box.innerHTML = btRenderResults();
        haptic("success");
        if (!_bt.res.n_apuestas) {
          errEl(_bt.contra
            ? "Ninguna apuesta del filtro admite contraria (mercados no binarios o cuota sin otro lado apostable)."
            : "Ningún resultado coincide con esos filtros.");
        }
        setTimeout(makeChartBacktest, 60);
      } catch (err) {
        haptic("error");
        errEl(_errTexto(err));
      } finally {
        _bt.loading = false;
        if (btn) { btn.disabled = false; btn.textContent = orig || "Simular"; }
      }
    }

    /* ── Buscador de mejor filtro (barrido server-side, INV-BIZ-15) ── */
    async function runSearch() {
      if (_bt.searching) return;
      const bank = parseFloat(_bt.bank_inicial), stake = parseFloat(_bt.stake_valor);
      const errEl = (msg, key) => _formErr("backtest", "data-bt-input", msg, key, ".bt-search-btn");
      errEl("");
      if (!_btValida(bank, stake, errEl)) return;

      const payload = { bank_inicial: bank, modo_stake: _bt.modo, stake_valor: stake };
      const btn = document.querySelector("[data-action='bt-search']");
      const orig = btn ? btn.textContent : "";
      _bt.searching = true;
      if (btn) { btn.disabled = true; btn.textContent = "Analizando combinaciones…"; }
      haptic("light");
      try {
        const resp = await fetch(`${API_URL}/api/backtest/search`, { method: "POST", headers: apiHeaders(), body: JSON.stringify(payload) });
        const j = await safeJson(resp);
        if (j.error === "historial_insuficiente") {
          _bt.search = j;
        } else if (j.error) {
          throw new Error(j.error);
        } else {
          _bt.search = j;
        }
        const box = document.getElementById("btSearch");
        if (box) box.innerHTML = btRenderSearch();
        haptic("success");
      } catch (err) {
        haptic("error");
        errEl(_errTexto(err));
      } finally {
        _bt.searching = false;
        if (btn) { btn.disabled = false; btn.textContent = orig || "Buscar el mejor filtro automáticamente"; }
      }
    }

    function btRenderSearch() {
      const d = _bt.search;
      if (!d) return "";
      if (d.error === "historial_insuficiente") {
        return `<div class="bt-alert bt-alert-amber" style="margin-top:12px"><strong>Historial insuficiente</strong> para el buscador (${d.n_total || 0} apuestas resueltas). Necesita más datos para separar una parte donde buscar y otra donde comprobar. Sigue registrando y vuelve más adelante.</div>`;
      }
      const sp = d.split || {};
      const cands = d.candidatos || [];
      // INV-MINI-60: un bot antiguo o una respuesta incompleta no deben pintar «undefined».
      const num = v => (typeof v === "number" && isFinite(v)) ? v : null;
      if (num(d.evaluados) == null) {
        return `<div class="bt-alert bt-alert-amber" style="margin-top:12px">El bot no devolvió el análisis completo. Prueba más tarde; si se repite, el bot de este canal necesita actualizarse.</div>`;
      }
      const n = v => num(v) ?? "—";
      const descarte = num(d.descartados_muestra) ? ` Descarté ${d.descartados_muestra} por tener menos de ${n(d.min_muestra)} apuestas.` : "";
      const parteBusca = num(sp.train_n) != null ? ` Busqué en las ${sp.train_n} apuestas más antiguas${sp.fecha_corte ? ` (hasta ${esc(_fechaLarga(sp.fecha_corte))})` : ""} y comprobé en las ${n(sp.test_n)} más recientes, que la búsqueda no usó.` : "";
      const resumen = `
    <div class="bt-alert bt-alert-muted" style="margin-top:12px">
      Probé <strong>${d.evaluados}</strong> combinaciones de filtros.${descarte}
      ${num(d.robustos) != null ? `<strong>${d.robustos}</strong> ${d.robustos === 1 ? "gana" : "ganan"} con más fuerza de la que daría la suerte` : ""}${num(d.sobreviven_oos) != null ? ` y <strong>${d.sobreviven_oos}</strong> ${d.sobreviven_oos === 1 ? "sigue" : "siguen"} ganando en las apuestas de comprobación` : ""}.${parteBusca}
      <br><em>Filtrar el pasado es exploración estadística: el rendimiento histórico no garantiza el futuro.</em>
    </div>`;

      if (!cands.length) {
        return resumen + `<div class="empty" style="margin-top:8px">Ningún subconjunto alcanzó la muestra mínima.</div>`;
      }

      const rows = cands.map((c, i) => {
        const badge = c.robusto
          ? `<span class="bt-badge bt-badge-ok">aguanta</span>`
          : (c.pasa_fdr ? `<span class="bt-badge bt-badge-warn">sin confirmar</span>` : `<span class="bt-badge bt-badge-muted">puede ser suerte</span>`);
        const trCol = c.roi_train >= 0 ? "var(--win)" : "var(--loss)";
        const teTxt = (c.roi_test == null)
          ? `<span style="color:var(--text-3)">—</span>`
          : `<span style="color:${c.roi_test >= 0 ? "var(--win)" : "var(--loss)"}">${fmtp(c.roi_test)}<small style="color:var(--text-3)"> (${c.n_test})</small></span>`;
        return `
    <div class="bt-cand">
      <div class="bt-cand-top">
        <span class="bt-cand-lbl">${esc(c.label)}</span>${badge}
      </div>
      <div class="bt-cand-metrics">
        <span>${_pl(c.n, "apuesta", "apuestas")}</span>
        <span>${fmtp(c.winrate * 100)} acierto</span>
        <span>necesita ${fmtp(c.break_even * 100)} para no perder</span>
        <span>ROI al buscar <strong style="color:${trCol}">${fmtp(c.roi_train)}</strong></span>
        <span>ROI al comprobar ${teTxt}</span>
      </div>
      <button class="bt-cand-apply" data-action="bt-apply" data-bt-idx="${i}">Aplicar este filtro</button>
    </div>`;
      }).join("");

      return resumen + `<div class="bt-cands">${rows}</div>`;
    }

    function btApply(idx) {
      const d = _bt.search;
      if (!d || !d.candidatos || !d.candidatos[idx]) return;
      const f = d.candidatos[idx].filtro || {};
      _bt.sel = { deportes: new Set(f.deportes || []), tipos: new Set(f.tipos || []), dias: new Set(f.dias_semana || []) };
      _bt.cuota_min = f.cuota_min != null ? String(f.cuota_min) : "";
      _bt.cuota_max = f.cuota_max != null ? String(f.cuota_max) : "";
      haptic("select");
      const sec = document.getElementById("backtest");
      if (sec) { sec.innerHTML = renderBacktest(); sec.classList.add("active"); }
      runBacktest();
      const r = document.getElementById("btResults");
      if (r) r.scrollIntoView({ behavior: _suave(), block: "start" });
    }

    /* ── Tab: Compounding Tracker (B9) ── */
    function renderCompounding() {
      if (!DATA?.apuestas?.length) return `<h2 class="section-header">Interés compuesto</h2><div class="card empty-start"><p>Aquí verás cómo habría crecido tu capital reinvirtiendo las ganancias. Necesitas apuestas resueltas para empezar.</p><button class="pill-btn primary" data-action="new-bet">${ico("plus", "ico-sm")}Registrar una apuesta</button></div>`;
      const capChip = (val, label) => `<button class="bt-chip${_ct.cap === val ? " active" : ""}" data-ct-cap="${val == null ? "" : val}">${label}</button>`;
      return `<h2 class="section-header">Interés <span>compuesto</span></h2>
    <div class="explainer" style="margin-bottom:14px">Recorre todo tu historial, sin filtros, apostando un % fijo de un capital que se recalcula cada mes. Puedes poner un tope a la unidad.</div>
    <div class="card" style="margin-bottom:12px">
      <div class="card-title" role="heading" aria-level="3">Parámetros</div>
      <div class="bt-form">
        <label class="bt-field"><span>Capital inicial</span>
          <div class="bt-input-wrap"><input class="bt-input" type="text" inputmode="decimal" data-ct-input="bank_inicial" value="${esc(_ct.bank_inicial)}"><span class="bt-prefix">u</span></div>
        </label>
        <label class="bt-field"><span>% del capital por apuesta</span>
          <div class="bt-input-wrap"><input class="bt-input" type="text" inputmode="decimal" data-ct-input="pct" value="${esc(_ct.pct)}"><span class="bt-prefix">%</span></div>
        </label>
      </div>
      <div class="bt-flbl">Tope de unidad máxima</div>
      <div class="bt-chips">${capChip(500, "500u")}${capChip(1000, "1,000u")}${capChip(2000, "2,000u")}${capChip(null, "Sin tope")}</div>
    </div>
    <div class="bt-actions bt-actions-quieta"><button class="bt-run bt-run-sec" data-action="ct-run">${_ct.loading ? "Calculando…" : "Calcular"}</button></div>
    <div id="ctResults">${_ct.res ? ctRenderResults() : ""}</div>`;
    }

    function ctRenderResults() {
      const r = _ct.res;
      if (!r) return "";
      const desglose = r.desglose_mensual || [];
      return `<div class="kpi-row" style="margin-top:12px">
      <div class="kpi"><div class="kpi-label">Capital final</div><div class="kpi-value accent">${fmtC(r.bank_final)}</div></div>
      <div class="kpi"><div class="kpi-label">Return</div><div class="kpi-value ${signColor(r.neto)}">${r.bank_inicial > 0 ? (r.neto >= 0 ? "+" : "") + (r.neto / r.bank_inicial * 100).toFixed(1) + "%" : "—"}</div></div>
    </div>
    <div class="card" style="margin:10px 0"><div class="card-title" role="heading" aria-level="3">Evolución del capital</div>${chartPlaceholder("chartCompounding", "bt2", true)}</div>
    <div class="card"><div class="card-title" role="heading" aria-level="3">Desglose año/mes</div>
      <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Mes</th><th>Capital inicial</th><th>Neto del mes</th><th>Capital final</th></tr></thead>
      <tbody>${desglose.map(m => {
        // desglose_mensual (analytics.py:_bt_metricas_neto) no trae bank_ini directo:
        // se deriva del neto acumulado (neto_fin = neto al cierre del mes; neto_fin − pl = neto al inicio).
        const bankIni = r.bank_inicial + (m.neto_fin - m.pl);
        const bankFin = r.bank_inicial + m.neto_fin;
        return `<tr><td>${mesCorto(m.mes)}</td><td class="num">${fmtC(bankIni)}</td><td class="num ${signColor(m.pl)}">${fmts(m.pl)}</td><td class="num">${fmtC(bankFin)}</td></tr>`;
      }).join("")}</tbody>
      </table></div>
    </div>
    ${r.quiebra ? `<div class="bt-alert bt-alert-danger" style="margin-top:10px">El capital llegó a 0u el ${esc(r.fecha_quiebra || "")} y la simulación se detuvo ahí.</div>` : ""}`;
    }

    async function runCompounding() {
      if (_ct.loading) return;
      const bank = parseFloat(_ct.bank_inicial), pct = parseFloat(_ct.pct);
      const errEl = (msg, key) => _formErr("compounding", "data-ct-input", msg, key, ".bt-actions");
      errEl("");
      if (!(bank > 0)) { errEl("El capital inicial debe ser mayor que 0.", "bank_inicial"); return; }
      if (!(pct > 0) || pct > 100) { errEl("El % del capital debe estar entre 0 y 100.", "pct"); return; }
      const payload = { bank_inicial: bank, modo_stake: "porcentaje", stake_valor: pct, filtros: {} };
      if (_ct.cap) payload.stake_cap = _ct.cap;
      const btn = document.querySelector("[data-action='ct-run']");
      const orig = btn ? btn.textContent : "";
      _ct.loading = true;
      if (btn) { btn.disabled = true; btn.textContent = "Calculando…"; }
      haptic("light");
      try {
        const resp = await fetch(`${API_URL}/api/backtest`, { method: "POST", headers: apiHeaders(), body: JSON.stringify(payload) });
        const j = await safeJson(resp);
        if (!resp.ok || j.error) throw new Error(j.error || `Error ${resp.status}`);
        _ct.res = j.resultado;
        const box = document.getElementById("ctResults");
        if (box) box.innerHTML = ctRenderResults();
        haptic("success");
        setTimeout(makeChartCompounding, 60);
      } catch (err) {
        haptic("error");
        errEl(_errTexto(err));
      } finally {
        _ct.loading = false;
        if (btn) { btn.disabled = false; btn.textContent = orig || "Calcular"; }
      }
    }

    function makeChartCompounding() {
      const c = document.getElementById("chartCompounding");
      const curva = _ct.res?.curva;
      if (!c || !curva?.length) return;
      destroyChart("ct");
      charts.ct = new Chart(c, { type: "line", data: { labels: curva.map(p => `#${p.i}`), datasets: [{ label: "Bank", data: curva.map(p => p.bank), borderColor: cssVar("--text"), backgroundColor: cFill("--text"), borderWidth: 2, pointRadius: 0, fill: true, tension: 0.2 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => fmtC(ctx.parsed.y) } } }, scales: { x: { grid: { display: false }, ticks: { display: false } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: axisM, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } } } } });
    }

    /* ── Tab: Apuestas ── */
    function renderApuestas() {
      const deportesUnicos = ["Todos", ...new Set(DATA.apuestas.map(a => a.deporte).filter(Boolean))];
      return `<h2 class="sr-only">Historial de apuestas</h2>
    <div class="g-toolbar">
      <button class="btn-add" data-action="new-bet">${ico("plus", "ico-sm")}Nueva apuesta</button>
      <button class="btn-unidad" data-action="open-unidad" title="Cambiar cuánto dinero vale 1 unidad">1u vale ${esc(fmtEq(1).replace("≈ ", ""))}</button>
    </div>
    <div class="search-wrap"><span class="search-icon">${ico("search")}</span><input class="search-input" type="search" aria-label="Buscar por equipo" placeholder="Buscar por equipo…" data-search-equipo value="${esc(filtroEquipo)}"></div>
    <div class="filter-row filter-row-wl">
      <button class="filter-chip${filtroSinLiq ? " active" : ""}" data-filtro-sinliq aria-pressed="${filtroSinLiq}">Sin liquidar <span class="chip-n">${_nSinLiq()}</span></button>
      <label class="filter-sel"><span class="sr-only">Deporte</span><select class="m-input" data-filtro-deporte-sel>${deportesUnicos.map(d => `<option value="${esc(d)}"${d === filtroDeporte ? " selected" : ""}>${d === "Todos" ? "Todos los deportes" : esc(d)}</option>`).join("")}</select></label>
    </div>
    <div id="apuestasLista">${renderApuestasList()}</div>`;
    }
    // Wager Log (B8): índice cronológico global (1..N sobre TODAS las apuestas,
    // no solo las filtradas/paginadas) — misma columna "#" que la referencia.
    function _wlIndiceMap() {
      const all = DATA.apuestas.slice().sort((a, b) => {
        const fa = a.fecha_partido || a.fecha || "", fb = b.fecha_partido || b.fecha || "";
        if (fa !== fb) return fa < fb ? -1 : 1;
        return (a.row_id || 0) - (b.row_id || 0);
      });
      const m = new Map();
      all.forEach((a, i) => m.set(a.row_id, i + 1));
      return m;
    }
    function _wlSortValue(a, col) {
      if (col === "fecha") return a.fecha_partido || a.fecha || "";
      if (col === "monto") return a.monto || 0;
      if (col === "cuota") return parseFloat(a.cuota) || 0;
      if (col === "ganancia") return ["win", "loss"].includes(a.status) ? netoDe(a) : -Infinity;
      return a.fecha_partido || a.fecha || "";
    }
    // Position: FAV/DOG para Moneyline/Handicap (cuota decimal < 2.0 = favorito,
    // implica >50% de probabilidad); el resto de tipos muestra su categoría
    // (igual que la referencia distingue "TOTAL" como posición).
    function posicionBet(a) {
      const tipo = tipoDe(a);
      const cuota = parseFloat(a.cuota);
      if (tipo === "Moneyline" || tipo === "Handicap") {
        if (!(cuota > 0)) return "—";
        return cuota < 2.0 ? "Favorito" : "No favorito";
      }
      return tipo;
    }
    function diaSemanaLabel(a) {
      const f = (a.fecha_partido || a.fecha || "").slice(0, 10);
      if (f.length !== 10) return "—";
      const d = new Date(f + "T12:00:00");
      if (isNaN(d)) return "—";
      return ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][d.getDay()];
    }
    function renderApuestasList() {
      const term = filtroEquipo.toLowerCase().trim();
      const _cn = document.querySelector("[data-filtro-sinliq] .chip-n"); if (_cn) _cn.textContent = _nSinLiq();
      // INV-MINI-61: «Quitar filtros (n)» junto al conteo siempre que haya alguno puesto.
      // INV-MINI-62: el filtro de la banda (vencidas, rachas…) tiene su propia salida; aquí solo cuentan los otros.
      const nFiltros = [!!term, filtroDeporte !== "Todos", filtroSinLiq].filter(Boolean).length;
      let filt = DATA.apuestas
        .filter(a => filtroDeporte === "Todos" || a.deporte === filtroDeporte)
        .filter(a => !filtroSinLiq || _esPend(a))
        .filter(a => !term || (a.equipo1 || "").toLowerCase().includes(term) || (a.equipo2 || "").toLowerCase().includes(term));
      const momentumActivo = !!filtroMomentumIds;
      if (momentumActivo) filt = filt.filter(a => filtroMomentumIds.has(a.row_id));
      const idxMap = _wlIndiceMap();
      const dir = wlSortDir === "asc" ? 1 : -1;
      const ordenado = filt.slice().sort((a, b) => {
        const va = _wlSortValue(a, wlSortCol), vb = _wlSortValue(b, wlSortCol);
        if (va < vb) return -1 * dir;
        if (va > vb) return 1 * dir;
        return 0;
      });
      // INV-MINI-56: todo el aviso es el botón de quitar el filtro (antes, una ✕ de 16 px).
      const filtroBanner = momentumActivo ? `<button class="filtro-banner" data-action="wl-clear-momentum"><span>Solo ${esc(filtroIdsTitulo)}</span><span class="fb-x">Quitar filtro${ico("x", "ico-sm")}</span></button>${_filtroVencidas() ? `<p class="note-line lote-ayuda">Toca G, P o N en cada una. Se guardan juntas y un solo «Deshacer» las devuelve todas.</p>` : ""}` : "";
      if (!ordenado.length) return `${filtroBanner}<div class="empty">${term ? `Ninguna apuesta coincide con «${esc(filtroEquipo.trim())}».` : "Ninguna apuesta coincide con estos filtros."}<br><button class="link-btn" data-action="wl-clear-all">Quitar filtros</button></div>`;
      const totalPages = Math.max(1, Math.ceil(ordenado.length / WL_PAGE_SIZE));
      if (wlPage > totalPages) wlPage = totalPages;
      if (wlPage < 1) wlPage = 1;
      const pagina = ordenado.slice((wlPage - 1) * WL_PAGE_SIZE, wlPage * WL_PAGE_SIZE);
      // INV-MINI-45: sin scroll horizontal. Móvil = lista agrupada por día (todos los
      // campos del Wager Log en dos líneas); escritorio = tabla compacta de 9 columnas.
      // Ambas se pintan y el CSS muestra la que corresponde (sin JS de viewport).
      const flecha = col => wlSortCol === col ? ico(wlSortDir === "asc" ? "up" : "down", "ico-xs") : "";
      const th = (col, label, cls) => `<th data-wl-sort="${col}"${cls ? ` class="${cls}"` : ""}>${label}${flecha(col)}</th>`;
      const filas = pagina.map(a => _wlFila(a, idxMap.get(a.row_id)));
      let lista = "", diaPrev = null;
      filas.forEach(f => {
        if (wlSortCol === "fecha" && f.fecha !== diaPrev) {
          diaPrev = f.fecha;
          lista += `<div class="wl-day">${_wlFechaLarga(f.fecha)}</div>`;
        }
        lista += f.row;
      });
      return `${filtroBanner}<div class="card wlog-card">
      <div class="card-head"><div class="card-title" role="heading" aria-level="3">${ordenado.length === DATA.apuestas.length ? _pl(ordenado.length, "apuesta", "apuestas") : `${ordenado.length} de ${_pl(DATA.apuestas.length, "apuesta", "apuestas")}`}</div>
        <label class="wl-sortsel"><span class="sr-only">Ordenar por</span><select data-wl-sort-sel>${_WL_ORDENES.map(([v, t]) => `<option value="${v}"${v === `${wlSortCol}:${wlSortDir}` ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
      ${nFiltros ? `<div class="wl-quitar-row"><button class="link-btn wl-quitar" data-action="wl-clear-all" data-keep-ids>Quitar filtros (${nFiltros})</button></div>` : ""}
      <div class="wl-list">${lista}</div>
      <div class="wl-table"><table class="data-table wager-log">
      <thead><tr><th class="wl-idx">#</th>${th("fecha", "Fecha")}<th>Partido</th><th>Mercado</th>${th("cuota", "Cuota", "num")}${th("monto", "Monto", "num")}<th class="num" title="Lo que se recibió; en pendientes, lo que se recibiría si gana">Cobro</th><th title="Resultado"><span aria-hidden="true">Res.</span><span class="sr-only">Resultado</span></th>${th("ganancia", "Neto", "num")}<th class="wl-acc"><span class="sr-only">Acciones</span></th></tr></thead>
      <tbody>${filas.map(f => f.tr).join("")}</tbody>
      </table></div>
      ${_leyendaHtml(pagina, "wl-leyenda")}
      <div class="wl-pager"${totalPages === 1 ? " hidden" : ""}>
        <button data-wl-page="-1" aria-label="Página anterior" ${wlPage <= 1 ? "disabled" : ""}>${ico("chevL", "ico-sm")}</button>
        <span>Página ${wlPage} de ${totalPages}</span>
        <button data-wl-page="1" aria-label="Página siguiente" ${wlPage >= totalPages ? "disabled" : ""}>${ico("chevR", "ico-sm")}</button>
      </div>
    </div>`;
    }
    const _WL_ORDENES = [["fecha:desc", "Más recientes"], ["fecha:asc", "Más antiguas"], ["ganancia:desc", "Más neto"], ["ganancia:asc", "Menos neto"], ["monto:desc", "Mayor monto"], ["monto:asc", "Menor monto"], ["cuota:desc", "Cuota más alta"], ["cuota:asc", "Cuota más baja"]];
    // INV-MINI-60: «Cobro» es lo recibido. Perdida 0u, nula devuelve lo apostado, ganada lo cobrado;
    // en una pendiente, lo que se recibiría si gana, atenuado y rotulado «posible».
    function _cobroCelda(a) {
      if (a.status === "win") return fmt(a.ganancia || (parseFloat(a.cuota) * (a.monto || 0)) || 0);
      if (a.status === "loss") return fmt(0);
      if (a.status === "void") return fmt(a.monto || 0);
      return a.potencial ? `<span class="muted">${fmt(a.potencial)}</span><div class="wlog-sub">posible</div>` : `<span class="muted">—</span>`;
    }
    // Una apuesta del Wager Log en sus dos formas (fila de lista móvil y <tr> de escritorio).
    function _wlFila(a, idx) {
      const fecha = (a.fecha_partido || a.fecha || "").slice(0, 10) || "—";
      const esParlay = (a.equipo2 || "").startsWith("PARLAY");
      const partido = esParlay ? esc(_parlayLbl(a)) : `${esc(partidoDe(a))}`;
      const mercadoRaw = formatTipoApuesta(a);
      const mercado = mercadoHtml(mercadoRaw);
      const pos = posicionBet(a);
      const posTag = (pos === "Favorito" || pos === "No favorito") ? `<span class="wl-tag">${pos}</span>` : "";
      const cls = a.status === "win" ? "win" : a.status === "loss" ? "loss" : a.status === "void" ? "void" : "pend";
      const estado = { win: "Ganada", loss: "Perdida", void: "Nula" }[a.status] || "Pendiente";
      const pend = !["win", "loss", "void"].includes(a.status);
      const ret = pend ? `<span class="wl-cobro">${a.potencial ? fmt(a.potencial) : "—"}</span>`
        : a.status === "void" ? `<span class="muted">Nula</span>`
        : `<span class="${signColor(netoDe(a))}">${fmts(netoDe(a))}</span>`;
      const cuota = a.cuota ? esc(String(a.cuota)) : "—";
      const idxTxt = idx ? `#${idx}` : "";
      // Lo que mostraba la tarjeta de Gestión: CLV y EV frente a la referencia, y editar/borrar.
      const clvTag = typeof a.clv === "number" ? `<span class="wl-tag ${a.clv >= 0 ? "green" : "red"}">CLV ${a.clv >= 0 ? "+" : ""}${(a.clv * 100).toFixed(1)}%</span>` : "";
      const evRef = _evRefTexto(a);
      const evLine = evRef ? `<div class="wl-meta" style="color:${evRef.color}">${evRef.html}</div>` : "";
      const label = esc(esParlay ? _parlayLbl(a) : partidoDe(a));
      const rid = a.row_id;
      const btnEdit = `<button class="btn-edit" data-action="edit-bet" data-rowid="${rid}" aria-label="Editar ${label}" title="Editar">${ico("edit")}</button>`;
      // INV-MINI-58: borrar vive dentro de la hoja de edición, no junto a Liquidar.
      // En el filtro de vencidas, G/P/N directos en la fila (liquidar en lote, un solo deshacer).
      const btnLiq = !(pend && rid != null) ? ""
        : _filtroVencidas() ? `<div class="liq-lote" role="group" aria-label="Liquidar ${label}" data-rowid="${rid}">${["win", "loss", "void"].map(r => `<button class="liq-mini liq-${r}" data-action="liquidar-res" data-rowid="${rid}" data-res="${r}" aria-pressed="false" aria-label="${_LIQ_LBL[r][1]}: ${label}">${_LIQ_LBL[r][0]}</button>`).join("")}</div>`
        : `<button class="bet-act wl-liq" data-action="liquidar" data-rowid="${rid}" aria-label="Liquidar ${label}">Liquidar</button>`;
      const vencida = pend && fecha !== "—" && fecha < _hoyMx();
      const dia = diaSemanaLabel(a);
      // INV-MINI-60: una sola meta en toda la app: fecha · deporte o liga · mercado. Aquí la fecha
      // ya está en la cabecera del día cuando se ordena por fecha.
      const fechaMeta = wlSortCol !== "fecha" ? `${_fechaVenc(a, esc(_wlFechaCorta(fecha)))} · ` : "";
      const enLote = _filtroVencidas() && pend;
      const acciones = `<div class="wl-actions">${btnLiq}${btnEdit}</div>`;
      const dotLbl = vencida ? "Pendiente, vencida" : estado;
      const tagV = (_liqFallidas.has(rid) ? `<span class="tag-fallo" data-fallo="${rid}">No se guardó</span>` : "");
      const row = `<div class="wl-row">
        <div class="bet-dot ${cls}" title="${dotLbl}" role="img" aria-label="${dotLbl}">${_marcaEstado(a)}</div>
        <div class="wl-main">
          <div class="wl-teams">${tagV}${partido}</div>
          <div class="wl-meta">${fechaMeta}${_depMeta(a)} · ${_queMetaDe(a)}${idxTxt ? ` · ${idxTxt}` : ""}</div>
          ${_origenLink(a, label)}${suspensionHtml(a)}${evLine}
          ${posTag || clvTag ? `<div class="wl-tags">${posTag}${clvTag}</div>` : ""}
        </div>
        <div class="wl-right">
          ${pend ? `<div class="wl-ret wl-ret-pend">${fmt(a.monto)} @ ${cuota}</div><div class="wl-stake">cobro posible ${a.potencial ? fmt(a.potencial) : "—"}</div>`
            : `<div class="wl-ret">${ret}</div><div class="wl-stake">${fmt(a.monto)} @ ${cuota}</div>`}
          ${enLote ? "" : acciones}
        </div>
        ${enLote ? `<div class="wl-foot">${acciones}</div>` : ""}
      </div>`;
      const tr = `<tr>
        <td class="wl-idx">${idx || "—"}</td>
        <td class="wl-fecha"><div>${_fechaVenc(a, _wlFechaCorta(fecha))}</div><div class="wlog-sub">${dia}</div></td>
        <td class="wl-partido"><div class="wl-ellipsis" title="${label}">${tagV}${partido}</div><div class="wlog-sub wl-ellipsis">${_depMeta(a)}${a.liga && a.liga !== a.deporte && !esParlay ? ` · ${esc(a.liga)}` : ""}</div></td>
        <td class="wl-mercado"><div class="wl-ellipsis" title="${esc(esParlay ? _queMetaDe(a) : mercadoEs(mercadoRaw))}">${esParlay ? esc(_queMetaDe(a)) : mercado}</div>${pos && pos !== mercadoRaw && !mercadoEs(mercadoRaw).toLowerCase().startsWith(tipoNombre(pos).toLowerCase()) ? `<div class="wlog-sub">${esc(tipoNombre(pos))}</div>` : ""}</td>
        <td class="num">${cuota}</td><td class="num">${fmt(a.monto)}</td><td class="num">${_cobroCelda(a)}</td>
        <td><span class="bet-dot ${cls}" title="${dotLbl}" role="img" aria-label="${dotLbl}">${_marcaEstado(a)}</span></td>
        <td class="num wl-ret">${pend ? `<span class="muted">—</span>` : a.status === "void" ? `<span class="muted">${fmt(0)}</span>` : ret}${clvTag ? `<div class="wlog-sub">${clvTag}</div>` : ""}</td>
        <td class="wl-acc">${btnLiq || `<span class="wl-liq-hueco" aria-hidden="true"></span>`}${btnEdit}</td>
      </tr>`;
      return { fecha, row, tr };
    }
    function _wlFechaCorta(f) {
      if (!f || f.length !== 10) return "—";
      const [y, m, d] = f.split("-").map(Number);
      return `${d} ${["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][m - 1]} ${y}`;
    }
    function _wlFechaLarga(f) {
      if (!f || f.length !== 10) return "Sin fecha";
      const [y, m, d] = f.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const dias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
      return `${dias[dt.getUTCDay()]} · ${d} ${meses[m - 1]} ${y}`;
    }
    const _RE_SUFIJO_HOME_AWAY = /^((?:Asian\s+Handicap|Handicap|Moneyline|1X2)(?:\s+[+\-]?\d+(?:\.\d+)?)?)\s*-\s*(Home|Away|Draw|Empate|Local|Visitante)\s*$/i;

    function formatTipoApuesta(a) {
      let t = (a?.tipo || "").trim();
      if (!t) return "";

      // 1) Unificar 1X2 → Moneyline.
      t = t.replace(/^1X2\b/i, "Moneyline");

      // 2) Traducir Home/Away/Draw → equipo concreto.
      const m = t.match(_RE_SUFIJO_HOME_AWAY);
      if (!m) return t;

      const base = m[1].trim();
      const sel = m[2].trim().toLowerCase();
      const eq1 = (a.equipo1 || "").trim();
      const eq2 = (a.equipo2 || "").trim();

      if (sel === "home" || sel === "local") return eq1 ? `${base} - ${eq1}` : t;
      if (sel === "away" || sel === "visitante") return eq2 ? `${base} - ${eq2}` : t;
      if ((sel === "draw" || sel === "empate") && /^moneyline/i.test(base))
        return `${base} - Empate`;
      return t;
    }

    // INV-XCUT-20 / INV-MINI-42: EV frente a la referencia (1xBet) del pick, o la nota en gris
    // cuando la referencia no ofrecía la línea del ticket (consenso, solo informativo).
    function _evRefTexto(a) {
      const nom = esc(DATA?.valor_ref?.nombre_ref || "1xBet");
      const pct = n => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(1)}%`;
      if (typeof a.ev_pick === "number") {
        const manual = String(a.ref_pick_fuente || "").toLowerCase().endsWith("_manual");
        return { color: a.ev_pick >= 0 ? "var(--win)" : "var(--loss)",
                 html: `EV vs ${nom}${manual ? " ✍️" : ""} ${pct(a.ev_pick)}` };
      }
      if (String(a.ref_pick_fuente || "").toLowerCase() === "consenso") {
        const ev = typeof a.ev_consenso === "number" ? ` · consenso EV ${pct(a.ev_consenso)}` : "";
        const mejor = a.cuota_mejor ? ` · mejor ${esc(a.casa_mejor || "")} ${esc(String(a.cuota_mejor))}` : "";
        return { color: "var(--text-3)", html: `${nom} no envía esta línea${ev}${mejor}` };
      }
      return null;
    }

    // Marcador de tele (INV-MINI-51): pestaña con letra, no icono. G ganada, P perdida, N nula,
    // J por jugarse, V vencida sin liquidar (INV-MINI-58, ver _letraEstado).
    const _STATUS_LETRA = { win: "G", loss: "P", void: "N" };
    // El bot guarda a veces el parlay como «PARLAY x3»: no anteponer otra vez «Parlay».
    // INV-MINI-61: un solo nombre en toda la app: «Parlay de 3» (título) y «3 patas» (meta).
    function _nPatasDe(a) { return (Array.isArray(a.legs) && a.legs.length) || parseInt((String(a.equipo2 || "").match(/x\s*(\d+)/i) || [])[1], 10) || 0; }
    function _parlayLbl(a) { const n = _nPatasDe(a); return n ? `Parlay de ${n}` : "Parlay"; }
    // Meta única de una apuesta (INV-MINI-61): fecha · deporte · mercado (o «N patas» en un parlay).
    function _depMeta(a) {
      const deps = new Set((Array.isArray(a.legs) ? a.legs : []).map(p => p.deporte).filter(Boolean));
      return esc(deps.size > 1 ? "Multideporte" : (a.deporte || a.liga || "—"));
    }
    function _queMetaDe(a) {
      if (String(a.equipo2 || "").startsWith("PARLAY")) { const n = _nPatasDe(a); return n ? `${n} patas` : "Parlay"; }
      return mercadoHtml(formatTipoApuesta(a));
    }
    const _esVencida = a => !["win", "loss", "void"].includes(a.status) && _diaDe(a) && _diaDe(a) < _hoyMx();
    const _fechaVenc = (a, txt) => _esVencida(a) ? `<span class="f-venc">${txt}</span>` : txt;
    // INV-MINI-46: partido aplazado, suspendido, abandonado… con motivo y fecha nueva. Vacío en un partido normal.
    function _fechaSuspension(s) {
      if (!s) return "";
      if (String(s).length <= 10) return _fechaLarga(String(s));
      const d = new Date(s);
      return isNaN(d) ? "" : d.toLocaleString("es-MX", { timeZone: "America/Mexico_City", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    }
    function suspensionHtml(a) {
      const s = a.suspension || {};
      if (!s.estado || ["win", "loss", "void"].includes(a.status)) return "";
      const fecha = _fechaSuspension(s.nueva_fecha);
      const partes = s.jugado
        ? [`Ya se jugó: ${esc(s.marcador || "")}. Liquídalo a mano.`]
        : [esc(s.estado[0].toUpperCase() + s.estado.slice(1)), s.motivo ? esc(s.motivo) : "Motivo aún no publicado",
           fecha ? `Nueva fecha: ${esc(fecha)}` : (["aplazado", "suspendido", "interrumpido"].includes(s.estado) ? "Sin fecha anunciada" : "")];
      const url = /^https:\/\/[^\s"'<>]+$/.test(s.fuente_url || "") ? ` · <a href="${esc(s.fuente_url)}" target="_blank" rel="noopener noreferrer">fuente</a>` : "";
      return `<div class="bet-meta" style="color:var(--pend)">${partes.filter(Boolean).join(" · ")}${url}</div>`;
    }
    // INV-MINI-62: una pata se lee igual en todas partes: partido, y debajo fecha · deporte · mercado @ cuota.
    function _pataLinea(p, i) {
      const teams = (p.equipo1 || p.equipo2) ? esc(partidoDe(p)) : "";
      const cuando = [_fechaLarga(p.fecha_partido), p.hora_partido].filter(Boolean).map(esc).join(" ");
      const ctx = [cuando, esc(p.deporte || p.liga || "")].filter(Boolean).join(" · ");
      const cuota = p.cuota ? ` @ ${esc(String(p.cuota))}` : "";
      return `<b>#${i + 1}</b> ${teams}<span class="leg-ctx">${teams ? " · " : ""}${ctx ? `${ctx} · ` : ""}</span>${mercadoHtml(p.tipo_apuesta || p.tipo || "—")}${cuota}`;
    }
    function renderBetItem(a) {
      const icon = a.status === "win" ? "win" : a.status === "loss" ? "loss" : a.status === "void" ? "void" : "pend";
      // Neto (no el cobro bruto, INV-MINI-36): una ganada de 1u a 1.90 es +0.9u.
      const res = a.status === "win" ? fmts(netoDe(a)) : a.status === "loss" ? fmt(netoDe(a)) : a.status === "void" ? `Nula` : `${fmt(a.potencial)}`;
      const resSub = a.status === "win" ? `<div class="bet-sub">cobro ${fmt(a.ganancia)}</div>`
        : (a.status !== "loss" && a.status !== "void" && a.potencial != null) ? `<div class="bet-sub">cobro posible</div>` : "";
      // INV-MINI-56: el cobro posible va neutro, igual que en Historial (el color es del resultado).
      const rc = a.status === "win" ? "green" : a.status === "loss" ? "red" : a.status === "void" ? "muted" : "";
      const _stMap = { win: ["Ganada", "win"], loss: ["Perdida", "loss"], void: ["Nula", "void"] };
      const [statusLabel, badgeKey] = _stMap[a.status] || ["Pendiente", "pend"];
      const esParlay = (a.equipo2 || "").startsWith("PARLAY");
      const teamsLabel = esParlay ? esc(_parlayLbl(a)) : `${esc(partidoDe(a))}`;
      const _cuando = esc(_fechaLarga(a.fecha_partido || a.fecha));
      // INV-MINI-56: en una pendiente la fecha va primero (no la corta la elipsis) y la vencida se marca.
      const _pendItem = !["win", "loss", "void"].includes(a.status);
      // INV-MINI-58: en una pendiente la cuota va a la derecha, junto a lo apostado (la elipsis la cortaba).
      const _cuotaMeta = _pendItem ? "" : ` @ ${esc(a.cuota)}`;
      const _queMeta = `${_depMeta(a)} · ${_queMetaDe(a)}${_cuotaMeta}`;
      const _vencida = _pendItem && _diaDe(a) && _diaDe(a) < _hoyMx();
      const metaLabel = `${_fechaVenc(a, _cuando)} · ${_queMeta}`;
      // INV-MINI-57: una sola fila en toda la app. «Vencida» va junto al nombre, como en Historial,
      // y la letra J lo dice también a los lectores de pantalla.
      const dotLbl = _vencida ? "Pendiente, vencida" : statusLabel;
      // INV-BIZ-16: patas estructuradas del parlay/combinada. Se muestra cada pick
      // con todos sus datos (antes solo se veía la pata #1 en las columnas planas).
      const legs = Array.isArray(a.legs) ? a.legs : [];
      const legsHtml = legs.length ? `<details class="bet-legs-fold"><summary>${legs.length} patas</summary><div class="bet-legs">${legs.map((p, i) => `<div>${_pataLinea(p, i)}</div>`).join("")}</div></details>` : "";
      // INV-XCUT-16: CLV visible en el listado si la apuesta tiene cierre registrado.
      const clvHtml = (typeof a.clv === "number")
        ? `<div class="bet-meta" style="color:${a.clv >= 0 ? "var(--win)" : "var(--loss)"}">CLV ${a.clv >= 0 ? "+" : ""}${(a.clv * 100).toFixed(1)}%</div>` : "";
      // INV-XCUT-20: EV del ticket frente a la línea justa de la referencia (1xBet) al registrar el pick.
      const evTxt = _evRefTexto(a);
      const evHtml = evTxt ? `<div class="bet-meta" style="color:${evTxt.color}">${evTxt.html}</div>` : "";
      // INV-MINI-57: pendiente compacta (≈ 96 px): lo apostado y el cobro posible en una línea y Liquidar debajo.
      const derecha = _pendItem
        ? `<div class="bet-monto">${fmt(a.monto)} @ ${esc(String(a.cuota || "—"))}</div><div class="bet-sub">cobro posible ${a.potencial != null ? fmt(a.potencial) : "—"}</div>${_accionFila(a)}`
        : `<div class="bet-badge bet-badge-${badgeKey}">${statusLabel}</div><div class="bet-monto">${fmt(a.monto)}</div><div class="bet-result ${rc}">${res}</div>${resSub}${_accionFila(a)}`;
      return `<div class="bet-item${_pendItem ? " bet-item-pend" : ""}"><div class="bet-dot ${icon}" title="${dotLbl}" role="img" aria-label="${dotLbl}">${_marcaEstado(a)}</div><div class="bet-info"><div class="bet-teams">${_liqFallidas.has(a.row_id) ? `<span class="tag-fallo" data-fallo="${a.row_id}">No se guardó</span>` : ""}${teamsLabel}</div><div class="bet-meta">${metaLabel}</div>${_origenLink(a, esc((a.equipo2 || "").startsWith("PARLAY") ? _parlayLbl(a) : partidoDe(a)))}${suspensionHtml(a)}${clvHtml}${evHtml}${legsHtml}</div><div class="bet-right">${derecha}</div></div>`;
    }
    // INV-MINI-65: enlace al mensaje original del pick en su canal de origen, solo en pendientes
    // (para identificarlo antes de liquidar). El bot manda `origen_url` (INV-OPS-56); se acepta
    // solo un https://t.me/… y en Telegram se abre con openTelegramLink (ver «abrir-origen»).
    function _origenLink(a, lbl) {
      const u = a?.status === "pending" ? String(a.origen_url || "") : "";
      if (!/^https:\/\/t\.me\/[A-Za-z0-9_]+(\/[A-Za-z0-9_]+)*$/.test(u)) return "";
      return `<a class="origen-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer" data-action="abrir-origen" aria-label="Ver el mensaje original de ${lbl} en Telegram">Mensaje original${ico("up", "ico-sm")}</a>`;
    }
    // INV-MINI-54: corregir donde se ve. Pendiente → «Liquidar»; resuelta → editar.
    function _accionFila(a) {
      if (a.row_id == null) return "";
      const lbl = esc((a.equipo2 || "").startsWith("PARLAY") ? _parlayLbl(a) : partidoDe(a));
      return a.status === "pending"
        ? `<button class="bet-act" data-action="liquidar" data-rowid="${a.row_id}" aria-label="Liquidar ${lbl}">Liquidar</button>`
        : `<button class="btn-edit bet-act-ico" data-action="edit-bet" data-rowid="${a.row_id}" aria-label="Editar ${lbl}" title="Editar">${ico("edit")}</button>`;
    }

    /* ── Charts ── */
    function axisM(v) { const a = Math.abs(v); return a >= 1000 ? `${(v / 1000).toFixed(1)} mil u` : `${+Number(v).toFixed(2)}u` }
    // Colores de gráfica SIEMPRE desde variables del tema (INV-MINI-16/44): nunca hex fijos.
    const CHART_FONT = "'Saira Condensed', 'Arial Narrow', sans-serif";
    function cAlpha(v, a) { return _hexAlpha(cssVar(v) || "#888888", a); }
    // Relleno degradado vertical bajo una línea (se resuelve con el área ya medida).
    // INV-MINI-53: relleno plano (sin degradado) y series de datos en tiza, nunca en el amarillo de selección.
    function cFill(v) { return cAlpha(v, 0.07); }
    // Línea con cero significativo (neto, ROI): tiza arriba, rojo de pérdida por debajo.
    function lineaCero() {
      const tiza = cssVar("--text"), rojo = cssVar("--loss");
      return {
        borderColor: tiza,
        segment: { borderColor: s => (s.p0.parsed.y < 0 || s.p1.parsed.y < 0) ? rojo : undefined },
        fill: { target: "origin", above: cAlpha("--text", 0.07), below: cAlpha("--loss", 0.12) },
      };
    }
    function destroyChart(k) { if (charts[k]) { charts[k].destroy(); delete charts[k]; } }

    function makeChartCumulative() {
      const c = document.getElementById("chartCumulative");
      const ord = apuestasOrdenadas();
      if (!c || !ord.length) return;
      destroyChart("cumulative");
      let acum = 0;
      const data = ord.map(a => { acum += netoDe(a); return +acum.toFixed(2); });
      charts.cumulative = new Chart(c, { type: "line", data: { labels: ord.map((_, i) => `#${i + 1}`), datasets: [{ label: "Ganancia acumulada", data, ...lineaCero(), borderWidth: 2, pointRadius: 0, tension: data.length > 500 ? 0 : 0.25 }] }, options: { responsive: true, normalized: true, spanGaps: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => fmts(ctx.parsed.y) } } }, scales: { x: { grid: { display: false }, ticks: { display: false } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: axisM, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } } } } });
    }

    function makeChartMonthlyPL() {
      const c = document.getElementById("chartMonthlyPL");
      if (!c) return;
      destroyChart("monthlypl");
      const datos = monthlyPLVista === "semanal" ? calcSemanal() : DATA.grafica_meses.map(m => ({ periodo: m.mes, neto: m.neto }));
      if (!datos.length) return;
      const labels = datos.map((d, i) => monthlyPLVista === "semanal" ? d.periodo.replace(/^\d{4}-/, "") : mesEje(d.periodo, i));
      charts.monthlypl = new Chart(c, { type: "bar", data: { labels, datasets: [{ label: "Neto", data: datos.map(d => +d.neto.toFixed(2)), backgroundColor: datos.map(d => d.neto >= 0 ? cAlpha("--win", 0.85) : cAlpha("--loss", 0.85)), borderRadius: 0, borderSkipped: false }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick"), autoSkip: labels.length > 18, maxRotation: 0 } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: axisM, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } } } } });
    }

    function makeChartMeses() {
      const c = document.getElementById("chartMeses");
      if (!c || !DATA.grafica_meses.length) return;
      destroyChart("meses");
      const labels = DATA.grafica_meses.map((m, i) => mesEje(m.mes, i));
      charts.meses = new Chart(c, { type: "bar", data: { labels, datasets: [{ label: "Apostado", data: DATA.grafica_meses.map(m => m.apostado), backgroundColor: "transparent", borderColor: cssVar("--text-2"), borderWidth: 2, borderRadius: 0, borderSkipped: false }, { label: "Cobrado", data: DATA.grafica_meses.map(m => m.ganado), backgroundColor: cAlpha("--text", 0.85), borderRadius: 0, borderSkipped: false }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, labels: { font: { size: 12, family: CHART_FONT }, usePointStyle: true, pointStyle: "rect", boxWidth: 12, padding: 10, color: cssVar("--text-2") } } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick"), autoSkip: labels.length > 18, maxRotation: 0 } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: axisM, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } } } } });
    }

    function makeChartDep() {
      const c = document.getElementById("chartDep");
      if (!c || !DATA.deportes.length) return;
      destroyChart("dep");
      const deps = [...DATA.deportes].sort((a, b) => b.roi - a.roi);
      charts.dep = new Chart(c, { type: "bar", data: { labels: deps.map(d => d.nombre), datasets: [{ label: "ROI %", data: deps.map(d => parseFloat(d.roi.toFixed(1))), backgroundColor: deps.map(d => d.roi >= 0 ? cAlpha("--win", 0.85) : cAlpha("--loss", 0.85)), borderRadius: 0, borderSkipped: false }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: v => `${v}%`, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") } } } } });
    }

    function makeChartRolling() {
      const c = document.getElementById("chartRolling");
      if (!c) return;
      destroyChart("rolling");
      const all = calcRolling(20);
      if (!all.length) return;
      const points = rollingShow >= 9999 ? all : all.slice(-rollingShow);
      charts.rolling = new Chart(c, { type: "line", data: { labels: points.map(p => `#${p.i + 1}`), datasets: [{ label: "ROI de las últimas 20", data: points.map(p => parseFloat(p.roi.toFixed(2))), ...lineaCero(), borderWidth: 2, pointRadius: 0, tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.parsed.y >= 0 ? "+" : ""}${ctx.parsed.y.toFixed(1)}%` } } }, scales: { x: { grid: { display: false }, ticks: { display: false } }, y: { grid: { color: cssVar("--chart-grid") }, ticks: { callback: v => `${v >= 0 ? "+" : ""}${v}%`, font: { size: 12, family: CHART_FONT }, color: cssVar("--chart-tick") }, afterDataLimits: scale => { const pad = Math.abs(scale.max - scale.min) * 0.15; scale.max += pad; scale.min -= pad; } } } } });
    }

    function initCharts() {
      if (!DATA || typeof Chart === "undefined") return;
      if (_noBlur && window.innerWidth < 768) return; // en Linux/tdesktop los charts son lazy (botón manual) en móvil
      Chart.defaults.color = cssVar("--chart-tick");
      Chart.defaults.borderColor = cssVar("--chart-grid");
      Chart.defaults.font.family = CHART_FONT;
      Chart.defaults.font.size = 12;
      try {
        Chart.defaults.scale.border.display = false;
        Chart.defaults.scale.ticks.maxRotation = 0;
        Chart.defaults.scale.ticks.autoSkipPadding = 14;
      } catch (_) {}
      Chart.defaults.elements.line.borderCapStyle = "round";
      Chart.defaults.elements.point.hoverRadius = 4;
      Chart.defaults.elements.point.hoverBorderWidth = 2;
      // Tooltips táctiles temáticos (se activan al tocar la gráfica en móvil).
      Chart.defaults.plugins.tooltip.backgroundColor = cssVar("--card2");
      Chart.defaults.plugins.tooltip.titleColor = cssVar("--text-2");
      Chart.defaults.plugins.tooltip.bodyColor = cssVar("--text");
      Chart.defaults.plugins.tooltip.borderColor = cssVar("--border");
      Chart.defaults.plugins.tooltip.borderWidth = 1;
      Chart.defaults.plugins.tooltip.padding = 12;
      Chart.defaults.plugins.tooltip.cornerRadius = 0;
      Chart.defaults.plugins.tooltip.boxPadding = 4;
      Chart.defaults.plugins.tooltip.titleFont = { weight: "500", size: 11 };
      Chart.defaults.plugins.tooltip.bodyFont = { weight: "600", size: 13 };
      Chart.defaults.plugins.legend.labels.usePointStyle = true;
      Chart.defaults.plugins.legend.labels.pointStyle = "circle";
      Chart.defaults.interaction = { mode: "index", intersect: false };
      const cur = partsOf(tabActual);
      if (cur.includes("evolucion")) { makeChartCumulative(); makeChartMonthlyPL(); makeChartMeses(); }
      if (cur.includes("deportes")) { makeChartDep(); }
      if (cur.includes("tipos")) { makeChartTipoMix(); }
      if (cur.includes("rolling")) { makeChartRolling(); }
      if (cur.includes("backtest") && _bt.res) { makeChartBacktest(); }
      if (cur.includes("compounding") && _ct.res) { makeChartCompounding(); }
    }

    /* ── Events ── */
    document.addEventListener("click", e => {
      if (e.target.closest("[data-filtro-sinliq]")) {
        filtroSinLiq = !filtroSinLiq; wlPage = 1; haptic("select");
        document.querySelectorAll("[data-filtro-sinliq]").forEach(c => { c.classList.toggle("active", filtroSinLiq); c.setAttribute("aria-pressed", String(filtroSinLiq)); });
        const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); return;
      }
      const chip = e.target.closest("[data-filtro-deporte]");
      if (chip) { filtroDeporte = chip.dataset.filtroDeporte; wlPage = 1; document.querySelectorAll("[data-filtro-deporte]").forEach(c => c.classList.toggle("active", c.dataset.filtroDeporte === filtroDeporte)); const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); return; }
      const rs = e.target.closest("[data-rolling-show]");
      if (rs) { rollingShow = parseInt(rs.dataset.rollingShow, 10); haptic("select"); document.querySelectorAll("[data-rolling-show]").forEach(b => { b.classList.toggle("active", b === rs); b.setAttribute("aria-pressed", String(b === rs)); }); destroyChart("rolling"); makeChartRolling(); return; }
      const mplVista = e.target.closest("[data-monthlypl-vista]");
      if (mplVista) { monthlyPLVista = mplVista.dataset.monthlyplVista; haptic("select"); document.querySelectorAll("[data-monthlypl-vista]").forEach(b => b.classList.toggle("active", b === mplVista)); destroyChart("monthlypl"); makeChartMonthlyPL(); return; }
      // Simulador (backtest): chips de modo de staking y de filtros.
      const btModo = e.target.closest("[data-bt-modo]");
      if (btModo) { btSetModo(btModo.dataset.btModo); return; }
      const btLado = e.target.closest("[data-bt-lado]");
      if (btLado) { btSetLado(btLado.dataset.btLado); return; }
      const btNB = e.target.closest("[data-bt-nb]");
      if (btNB) { btToggleNB(); return; }
      const btChip = e.target.closest("[data-bt-toggle]");
      if (btChip) { btToggle(btChip.dataset.btToggle, btChip.dataset.btValue); return; }
      const ctCap = e.target.closest("[data-ct-cap]");
      if (ctCap) { _ct.cap = ctCap.dataset.ctCap === "" ? null : parseInt(ctCap.dataset.ctCap, 10); haptic("select"); document.querySelectorAll("[data-ct-cap]").forEach(b => b.classList.toggle("active", b === ctCap)); return; }
      const ctRun = e.target.closest("[data-action='ct-run']");
      if (ctRun) { runCompounding(); return; }
      // INV-MINI-53: el aviso de pendientes vencidas lleva al historial filtrado a esas apuestas.
      if (e.target.closest("[data-action='ver-vencidas']")) {
        const hoy = _hoyMx();
        filtroMomentumIds = new Set(DATA.apuestas.filter(a => !["win", "loss", "void"].includes(a.status) && _diaDe(a) && _diaDe(a) < hoy).map(a => a.row_id));
        filtroIdsTitulo = "pendientes vencidas";
        wlPage = 1;
        haptic("select");
        showGroup("historial"); showTab("apuestas");
        // INV-MINI-57: el aviso del filtro y la primera vencida quedan a la vista.
        setTimeout(() => document.querySelector(".filtro-banner")?.scrollIntoView({ block: "start", behavior: "auto" }), 60);
        return;
      }
      // INV-MINI-60: desde Ventaja, el Historial filtrado a las apuestas que aún no tienen cuota de cierre.
      if (e.target.closest("[data-action='ver-sin-cierre']")) {
        // INV-MINI-61: solo resueltas; una pendiente todavía no puede tener cuota de cierre.
        filtroMomentumIds = new Set(DATA.apuestas.filter(a => ["win", "loss"].includes(a.status) && typeof a.clv !== "number").map(a => a.row_id));
        filtroIdsTitulo = "apuestas resueltas sin cuota de cierre";
        wlPage = 1;
        haptic("select");
        showGroup("historial"); showTab("apuestas");
        setTimeout(() => document.querySelector(".filtro-banner")?.scrollIntoView({ block: "start", behavior: "auto" }), 60);
        return;
      }
      const momFiltrar = e.target.closest("[data-action='momentum-filtrar']");
      if (momFiltrar) {
        const m = calcMomentum(momentumN, momentumTipo);
        filtroMomentumIds = new Set(m.picks.map(p => p.row_id));
        filtroIdsTitulo = "picks de esta racha";
        wlPage = 1;
        haptic("select");
        showGroup("historial"); showTab("apuestas");
        return;
      }
      const _clearAll = e.target.closest("[data-action='wl-clear-all']");
      if (_clearAll) {
        if (!_clearAll.hasAttribute("data-keep-ids")) filtroMomentumIds = null;
        filtroEquipo = ""; filtroDeporte = "Todos"; filtroSinLiq = false; wlPage = 1;
        const s = document.querySelector("[data-search-equipo]"); if (s) s.value = "";
        const ds = document.querySelector("[data-filtro-deporte-sel]"); if (ds) ds.value = "Todos";
        document.querySelectorAll("[data-filtro-sinliq]").forEach(c => { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
        document.querySelectorAll("[data-filtro-deporte]").forEach(c => c.classList.toggle("active", c.dataset.filtroDeporte === "Todos"));
        const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList();
        return;
      }
      const wlClear = e.target.closest("[data-action='wl-clear-momentum']");
      if (wlClear) { filtroMomentumIds = null; wlPage = 1; const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); return; }
      const wlPrev = e.target.closest("[data-wl-page]");
      if (wlPrev) {
        wlPage += parseInt(wlPrev.dataset.wlPage, 10);
        const l = document.getElementById("apuestasLista");
        if (l) {
          l.innerHTML = renderApuestasList();
          // Al cambiar de página, volver al inicio de la lista (no quedarse al pie).
          const y = l.getBoundingClientRect().top + window.scrollY - 80;
          if (window.scrollY > y) window.scrollTo({ top: y, behavior: _suave() });
        }
        return;
      }
      const wlSort = e.target.closest("[data-wl-sort]");
      if (wlSort) {
        const col = wlSort.dataset.wlSort;
        if (wlSortCol === col) wlSortDir = wlSortDir === "asc" ? "desc" : "asc";
        else { wlSortCol = col; wlSortDir = "desc"; }
        wlPage = 1;
        const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList();
        return;
      }

      const grp = e.target.closest("[data-group]");
      if (grp) { showGroup(grp.dataset.group); return; }
      const sub = e.target.closest("[data-section]");
      if (sub) { haptic("select"); showTab(sub.dataset.section); return; }
      const advOpen = e.target.closest("[data-advanced]");
      if (advOpen) { openAdvanced(advOpen.dataset.advanced || null); return; }
      const advClose = e.target.closest("[data-advanced-close]");
      if (advClose) { closeAdvanced(); return; }
      const mesCal = e.target.closest("[data-mescal-dir]");
      if (mesCal) { haptic("select"); cambiarMesCal(parseInt(mesCal.dataset.mescalDir, 10)); return; }
      const calDay = e.target.closest("[data-cal-day]");
      if (calDay) { haptic("select"); calSelectDay(calDay.dataset.calDay, true); return; }
      // «Ver las N de ese día» (tarjeta del último día en Resumen) → Calendario en ese día.
      const gotoDia = e.target.closest("[data-goto-dia]");
      if (gotoDia) {
        const dia = gotoDia.dataset.gotoDia;
        haptic("select");
        if (mesesDisponibles.includes(dia.slice(0, 7))) mesCalActual = dia.slice(0, 7);
        showTab("calendario");
        calSelectDay(dia);
        return;
      }

      const actEl = e.target.closest("[data-action]");
      const act = actEl?.dataset.action;
      
      if (e.target.id === "mOverlay") { requestCloseModal(); return; }
      
      if (act) {
        if (act === "logout") { logout(); return; }
        if (act === "cerrar-app") { tg?.close?.(); return; }
        // INV-MINI-65: dentro de Telegram, el enlace t.me se abre en el propio cliente.
        if (act === "abrir-origen") { if (tg?.openTelegramLink && tg.initData) { e.preventDefault(); tg.openTelegramLink(actEl.href); } return; }
        if (act === "recargar-pagina") { location.reload(); return; }
        if (act === "recargar") { recargar(); return; }
        if (act === "new-bet") { openModal(null); return; }
        if (act === "edit-bet") { openModal(parseInt(actEl.dataset.rowid, 10)); return; }
        if (act === "liquidar") { openLiquidar(parseInt(actEl.dataset.rowid, 10)); return; }
        if (act === "liquidar-res") { liquidarComo(parseInt(actEl.dataset.rowid, 10), actEl.dataset.res, e.detail === 0); return; }
        if (act === "delete-bet") { confirmDel(parseInt(actEl.dataset.rowid, 10), actEl.dataset.label); return; }
        if (act === "close-modal") { requestCloseModal(); return; }
        if (act === "open-unidad") { openUnidadModal(); return; }
        if (act === "save-unidad") { saveUnidad(); return; }
        if (act === "trigger-upload") { document.getElementById("uInput").click(); return; }
        if (act === "add-parlay-pick") { addParlayPick(); return; }
        if (act === "calc-cuota") { calcCuotaAuto(); return; }
        if (act === "set-fecha-now") { setFechaNow(); return; }
        if (act === "submit-bet") { submitBet(); return; }
        if (act === "remove-parlay-pick") { removeParlayPick(parseInt(actEl.dataset.idx, 10)); return; }
        // INV-MINI-58: un toque carga todas las gráficas de la vista, no una a una.
        if (act === "load-lazy-chart") { document.querySelectorAll('[data-action="load-lazy-chart"]').forEach(b => { if (b.offsetParent !== null || b === actEl) loadLazyChart(b.dataset.canvasId, b.dataset.makeKey); }); return; }
        if (act === "retry-patrones") { fetchPatrones(false); return; }
        if (act === "force-patrones") { fetchPatrones(true); return; }
        if (act === "share-card") { shareCard(); return; }
        if (act === "bt-run") { runBacktest(); return; }
        if (act === "bt-reset") { btReset(); return; }
        if (act === "bt-search") { runSearch(); return; }
        if (act === "bt-apply") { btApply(parseInt(actEl.dataset.btIdx, 10)); return; }
      }
    });
    // Teclado (INV-MINI-13, delegación global): Esc cierra la hoja; Enter/Espacio
    // activan los controles propios con role=button (zona de subida, banners).
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && document.getElementById("mOverlay")) { e.preventDefault(); requestCloseModal(); return; }
      // INV-MINI-57: Ctrl/Cmd+Z deshace la liquidación mientras corre el plazo.
      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z") && !e.shiftKey && _liqLote.length && _toastAcc && _toastAcc.alVencer
          && !e.target.closest?.("input, textarea, select, [contenteditable]")) { e.preventDefault(); _toastAcc.b.click(); return; }
      // INV-MINI-56: atajos de teclado (escritorio): N nueva apuesta, / buscar en Historial.
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !document.getElementById("mOverlay")
          && !e.target.closest?.("input, textarea, select, [contenteditable]") && DATA) {
        if (e.key === "n" || e.key === "N") { e.preventDefault(); openModal(null); return; }
        if (e.key === "/") {
          e.preventDefault();
          if (tabActual !== "apuestas") showTab("apuestas");
          setTimeout(() => document.querySelector("[data-search-equipo]")?.focus(), 30);
          return;
        }
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('[role="button"][data-action]')) {
        e.preventDefault(); e.target.click();
      }
    });
    let _buscarT = null;
    document.addEventListener("input", e => {
      if (e.target.closest?.("#mOverlay")) _markSheetDirty();
      const el = e.target.closest("[data-search-equipo]");
      if (el) {
        filtroEquipo = el.value; wlPage = 1;
        clearTimeout(_buscarT);
        _buscarT = setTimeout(() => { const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); }, 150);
        return;
      }

      const pInput = e.target.closest("[data-parlay-idx]");
      if (pInput) {
        const idx = parseInt(pInput.dataset.parlayIdx, 10);
        const field = pInput.dataset.parlayField;
        if (_parlayPicks[idx]) {
          _parlayPicks[idx][field] = pInput.value;
          if (field === "cuota") calcCuotaAuto(true);
        }
      }
      
      if (e.target.id === "mCuotaTotal") {
        const msg = document.getElementById("cuotaAutoMsg");
        if (msg) msg.hidden = true;
      }

      if (e.target.closest("[data-unidad-input]")) { _syncUnidadPreview(); return; }

      const btIn = e.target.closest("[data-bt-input]");
      if (btIn) {
        const k = btIn.dataset.btInput;
        // Normaliza el separador decimal (coma→punto) en los campos numéricos del
        // simulador para que el teclado en locale ES (móvil/Telegram) y el de
        // escritorio manden EXACTAMENTE el mismo payload. Inocuo en date_from/date_to
        // (formato YYYY-MM-DD, sin comas). Los inputs son type="text" inputmode="decimal"
        // a propósito: type="number" descartaba "1,50" dejando .value vacío.
        _bt[k] = btIn.value.replace(/,/g, ".");
        return;
      }
      const ctIn = e.target.closest("[data-ct-input]");
      if (ctIn) { _ct[ctIn.dataset.ctInput] = ctIn.value.replace(/,/g, "."); return; }
    });
    document.addEventListener("change", e => {
      const el = e.target.closest("#mEsParlay");
      if (el) { toggleParlay(el.checked); return; }

      const dsel = e.target.closest("[data-filtro-deporte-sel]");
      if (dsel) { filtroDeporte = dsel.value; wlPage = 1; const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); return; }
      const osel = e.target.closest("[data-wl-sort-sel]");
      if (osel) { [wlSortCol, wlSortDir] = osel.value.split(":"); wlPage = 1; const l = document.getElementById("apuestasLista"); if (l) l.innerHTML = renderApuestasList(); return; }
      const mN = e.target.closest("[data-momentum-n]");
      if (mN) { momentumN = parseInt(mN.value, 10); actualizarMomentum(); return; }
      const mT = e.target.closest("[data-momentum-tipo]");
      if (mT) { momentumTipo = mT.value; actualizarMomentum(); return; }

      const uEl = e.target.closest("[data-action='upload-image']");
      if (uEl && uEl.files?.length) { analyzeTicket(uEl.files[0]); }
    });
    // INV-MINI-13: drag&drop por delegación global (sin eventos inline en el HTML).
    document.addEventListener("dragover", e => {
      const z = e.target.closest("[data-dropzone]");
      if (z) { e.preventDefault(); z.classList.add("drag"); }
    });
    document.addEventListener("dragleave", e => {
      const z = e.target.closest("[data-dropzone]");
      if (z) { z.classList.remove("drag"); }
    });
    document.addEventListener("drop", e => {
      const z = e.target.closest("[data-dropzone]");
      if (z) { handleDrop(e); }
    });

    const _ALWAYS_RERENDER = new Set(["apuestas", "calendario", "patrones", "backtest", "compounding"]);

    /* ── Sub-navegación (segmented control) del grupo activo o de la vista "Más" ── */
    function renderSubNav() {
      const el = document.getElementById("subNav");
      if (!el) return;
      const g = NAV_GROUPS.find(x => x.id === currentGroup) || NAV_GROUPS[0];
      const secs = sectionsOf(g);
      el.setAttribute("aria-label", `Secciones de ${g.label}`);
      el.innerHTML = secs.map(s => {
        const on = s === tabActual;
        return `<button class="sub-chip${on ? " active" : ""}" data-section="${s}" aria-pressed="${on}">${esc(SECTION_LABELS[s] || s)}</button>`;
      }).join("");
      el.style.display = secs.length > 1 ? "flex" : "none";
      // El chip activo siempre a la vista (con 8 en Análisis, la fila se desplaza)
      // y degradado en el borde que aún tiene chips ocultos.
      // INV-MINI-56: se mide con el layout ya pintado (y otra vez al cargar las fuentes) para
      // que la activa quede centrada y fuera del degradado.
      const centrar = () => {
        const act = el.querySelector(".sub-chip.active");
        if (act && el.scrollWidth > el.clientWidth) {
          const ra = act.getBoundingClientRect(), re = el.getBoundingClientRect();
          el.scrollLeft += (ra.left - re.left) - (re.width - ra.width) / 2;
        }
        _syncSubNavFade();
      };
      centrar();
      requestAnimationFrame(centrar);
      document.fonts?.ready?.then(centrar);
    }
    function _syncSubNavFade() {
      const el = document.getElementById("subNav");
      if (!el) return;
      el.classList.toggle("fade-end", el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
      el.classList.toggle("fade-start", el.scrollLeft > 4);
    }
    document.addEventListener("scroll", e => { if (e.target?.id === "subNav") _syncSubNavFade(); }, true);
    // INV-MINI-57: al bajar, la cabecera se compacta (sin saludo ni hora); con histéresis para no parpadear.
    let _hdrCompacta = false;
    window.addEventListener("scroll", () => {
      const c = _hdrCompacta ? window.scrollY > 8 : window.scrollY > 64;
      if (c === _hdrCompacta) return;
      _hdrCompacta = c;
      document.body.classList.toggle("hdr-compacta", c);
    }, { passive: true });
    function showGroup(groupId) {
      const g = NAV_GROUPS.find(x => x.id === groupId);
      if (!g) return;
      haptic("light");
      showTab(sectionsOf(g)[0]);
    }
    // Compatibilidad: enlaces antiguos a la sub-vista «Más análisis».
    function openAdvanced(section) { haptic("light"); showTab(section || sectionsOf(NAV_GROUPS.find(x => x.id === "analisis"))[0]); }
    function closeAdvanced() { showGroup("resumen"); }

    function showTab(id) {
      // Secciones retiradas o que viven dentro de una pestaña compuesta (INV-MINI-50):
      // se abre la pestaña que las contiene y, si no es la primera, se baja hasta ella.
      id = SECTION_ALIAS[id] || id;
      const parteDestino = _PARTE_DE[id] ? id : null;
      if (parteDestino) id = _PARTE_DE[id];
      // Liberar canvases del tab anterior antes de cambiar
      const prev = partsOf(tabActual);
      if (prev.includes("evolucion")) { destroyChart("meses"); destroyChart("cumulative"); destroyChart("monthlypl"); }
      if (prev.includes("deportes")) { destroyChart("dep"); }
      if (prev.includes("tipos")) { destroyChart("tipomix"); }
      if (prev.includes("rolling")) { destroyChart("rolling"); }
      if (prev.includes("backtest")) { destroyChart("bt"); }
      if (prev.includes("compounding")) { destroyChart("ct"); }
      // Sincronizar el grupo activo con la sección destino
      const g = groupOf(id);
      if (g) currentGroup = g.id;
      document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
      partsOf(id).forEach(pid => {
        const sec = document.getElementById(pid);
        if (!sec || !_RENDER_FNS[pid]) return;
        if (!_renderedSections.has(pid) || _ALWAYS_RERENDER.has(pid)) {
          sec.innerHTML = _RENDER_FNS[pid]();
          _renderedSections.add(pid);
        }
        sec.classList.add("active");
      });
      const cambioDeVista = tabActual !== id;
      tabActual = id;
      // INV-MINI-56: otra vista empieza arriba (antes conservaba el desplazamiento de la anterior).
      if (cambioDeVista && !(parteDestino && parteDestino !== partsOf(id)[0])) window.scrollTo({ top: 0, behavior: "instant" });
      if (parteDestino && parteDestino !== partsOf(id)[0]) {
        setTimeout(() => document.getElementById(parteDestino)?.scrollIntoView({ behavior: _suave(), block: "start" }), 60);
      }
      // Estado activo de la nav inferior
      document.querySelectorAll(".nav-item").forEach(t => {
        const on = t.dataset.group === currentGroup;
        t.classList.toggle("active", on);
        if (on) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
      });
      renderSubNav();
      setTimeout(initCharts, 80);
    }

    // Recarga en segundo plano: la vista y el scroll se quedan donde estaban, solo gira
    // el icono de recargar; los datos se sustituyen cuando llegan (cargarDatos pinta
    // primero la caché, que es lo que ya está en pantalla).
    async function recargar() {
      if (cargando) return;
      cargando = true;
      _setRefreshing(true);
      const y = window.scrollY;
      // No borramos el análisis IA guardado: persiste entre recargas y sesiones.
      // El usuario pide uno nuevo con "⚡ Nuevo análisis" cuando lo necesite; la
      // fecha de "Generado:" deja claro a qué historial corresponde.
      _patronesData = null;
      _patronesPeekDone = false;   // un refresh completo vuelve a reconciliar con el bot
      try { await cargarDatos(); } finally {
        cargando = false;
        _setRefreshing(false);
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
    }

    // ── Hora de la última sincronización (cabecera) ──
    let _lastSync = 0;
    function _syncTexto() {
      if (!_lastSync) return "";
      const min = Math.floor((Date.now() - _lastSync) / 60000);
      return min < 1 ? "Actualizado ahora" : min < 60 ? `Actualizado hace ${min} min` : `Actualizado hace ${Math.floor(min / 60)} h`;
    }
    function _updateSyncLabel() {
      const el = document.getElementById("syncLabel");
      if (el) el.textContent = _syncTexto();
    }
    setInterval(_updateSyncLabel, 60000);
    function _setRefreshing(on) {
      document.querySelectorAll(".refresh-btn").forEach(b => {
        b.classList.toggle("spinning", on);
        b.setAttribute("aria-busy", on ? "true" : "false");
      });
      const el = document.getElementById("syncLabel");
      if (el && on) el.textContent = "Actualizando…";
      else _updateSyncLabel();
    }

    // Aviso breve (guardado, borrado). role=status: lo anuncian los lectores de pantalla.
    let _toastT = null;
    function _toastEl() {
      let el = document.getElementById("toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "toast"; el.className = "toast";
        el.setAttribute("role", "status");
        document.body.appendChild(el);
      }
      return el;
    }
    function _toast(msg, ms = 2600) {
      _toastAccionCerrar(true);
      const el = _toastEl();
      el.classList.remove("toast-con-accion", "toast-pausa");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(_toastT);
      _toastT = setTimeout(() => el.classList.remove("show"), ms);
    }
    // Aviso con una acción (p. ej. «Deshacer»): el botón vive lo mismo que el aviso.
    // INV-MINI-57: el aviso es dueño del plazo. Barra de cuenta atrás; se pausa con el ratón
    // encima o con el foco de teclado dentro (WCAG 2.2.1) y al vencer ejecuta `alVencer`.
    // Otro aviso que llegue antes lo cierra y ejecuta `alVencer` en ese momento.
    let _toastAcc = null;
    function _toastAccionCerrar(ejecutar) {
      const a = _toastAcc;
      if (!a) return;
      _toastAcc = null;
      clearTimeout(_toastT); a.ctrl.abort();
      _toastEl().classList.remove("show", "toast-con-accion", "toast-pausa");
      if (ejecutar && a.alVencer) a.alVencer();
    }
    // INV-MINI-59: un error que no caduca (ms = 0) con una hoja abierta se dice dentro de la hoja,
    // con su botón, y no tapa sus opciones; al cerrar la hoja pasa al aviso de abajo si sigue en pie.
    let _avisoPendiente = null;
    function _avisoEnHoja(sheet, msg, etiqueta, fn) {
      const body = sheet.querySelector(".m-body") || sheet;
      body.querySelector(".m-aviso")?.remove();
      const d = document.createElement("div"); d.className = "m-aviso"; d.setAttribute("role", "alert");
      const p = document.createElement("p"); p.textContent = msg;
      const b = document.createElement("button"); b.type = "button"; b.className = "m-aviso-act"; b.textContent = etiqueta;
      b.addEventListener("click", () => { d.remove(); _avisoPendiente = null; fn(); });
      d.append(p, b); body.prepend(d);
      try { d.scrollIntoView({ block: "nearest" }); } catch (_) {}
    }
    function _toastAccion(msg, etiqueta, fn, ms, alVencer, enfocar) {
      const hoja = !(ms > 0) && document.getElementById("mSheet");
      if (hoja) { _avisoEnHoja(hoja, msg, etiqueta, fn); _avisoPendiente = { msg, etiqueta, fn }; return; }
      _toastAccionCerrar(true);
      const el = _toastEl();
      el.textContent = "";
      const t = document.createElement("span"); t.className = "toast-msg"; t.textContent = msg;
      const b = document.createElement("button"); b.type = "button"; b.className = "toast-act"; b.textContent = etiqueta;
      el.append(t, b);
      // INV-MINI-58: ms = 0 → el aviso no caduca (un error no se pierde por apartar la vista) y
      // lleva su propio botón para cerrarlo; con plazo, barra de cuenta atrás.
      el.classList.toggle("toast-error", !(ms > 0));
      if (ms > 0) {
        const barra = document.createElement("i"); barra.className = "toast-bar"; barra.setAttribute("aria-hidden", "true");
        barra.style.animationDuration = `${ms}ms`;
        el.append(barra);
      } else {
        const x = document.createElement("button"); x.type = "button"; x.className = "toast-x"; x.setAttribute("aria-label", "Cerrar aviso");
        x.innerHTML = ico("x", "ico-sm");
        x.addEventListener("click", () => { if (_toastAcc === a) _toastAccionCerrar(false); });
        el.append(x);
      }
      el.classList.remove("toast-pausa");
      el.classList.add("show", "toast-con-accion");
      const ctrl = new AbortController(), on = { signal: ctrl.signal };
      const a = { alVencer, ctrl, b, restante: ms, desde: Date.now() };
      _toastAcc = a;
      const vence = () => { if (_toastAcc === a) _toastAccionCerrar(true); };
      const pausar = () => {
        if (!(ms > 0) || _toastAcc !== a || el.classList.contains("toast-pausa")) return;
        clearTimeout(_toastT); a.restante -= Date.now() - a.desde; el.classList.add("toast-pausa");
      };
      const seguir = () => {
        if (_toastAcc !== a || !el.classList.contains("toast-pausa")) return;
        if (el.matches(":hover") || (el.contains(document.activeElement) && document.activeElement.matches(":focus-visible"))) return;
        el.classList.remove("toast-pausa"); a.desde = Date.now();
        _toastT = setTimeout(vence, Math.max(a.restante, 1500));
      };
      el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") pausar(); }, on);
      el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") setTimeout(seguir, 0); }, on);
      el.addEventListener("focusin", () => { if (b.matches(":focus-visible")) pausar(); }, on);
      el.addEventListener("focusout", () => setTimeout(seguir, 0), on);
      b.addEventListener("click", () => {
        if (_toastAcc !== a) return;
        _toastAcc = null; clearTimeout(_toastT); ctrl.abort();
        el.classList.remove("show", "toast-con-accion", "toast-pausa");
        fn();
      }, on);
      clearTimeout(_toastT);
      if (ms > 0) _toastT = setTimeout(vence, ms);
      if (enfocar) setTimeout(() => { if (_toastAcc === a) b.focus({ preventScroll: true }); }, 60);
    }

    /* ── Compartir imagen: descarga la tarjeta PNG del bot (/api/share-card,
       misma imagen que el botón de Telegram) y la comparte con Web Share API
       (fallback a descarga). El render vive 100% en el bot (INV-MINI-02). ── */
    let _sharing = false;
    async function shareCard() {
      if (_sharing) return;
      _sharing = true;
      const btn = document.querySelector("[data-action='share-card']");
      const txt = btn ? btn.innerHTML : "";
      if (btn) { btn.disabled = true; btn.textContent = "Generando…"; }
      haptic("select");
      // Aviso visible dentro Y fuera de Telegram: tg.showAlert es un NO-OP cuando la app
      // no corre dentro del cliente Telegram (el SDK del CDN crea window.Telegram.WebApp
      // igual, pero sin cliente que reciba el postMessage) → usar alert() real ahí.
      const notify = (m) => (tg?.initData && tg.showAlert) ? tg.showAlert(m) : alert(m);
      // Descarga directa del PNG (camino fiable en escritorio y fallback universal).
      const descargar = (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "resumen-apuestas.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        haptic("success");
      };
      try {
        const res = await fetch(`${API_URL}/api/share-card`, { headers: apiHeaders() });
        if (!res.ok) {
          notify(res.status === 404 ? "Aún no hay datos para compartir."
               : res.status === 401 ? "Sesión expirada. Vuelve a iniciar sesión para compartir."
               : "No se pudo generar la imagen.");
          return;
        }
        const blob = await res.blob();
        const file = new File([blob], "resumen-apuestas.png", { type: "image/png" });
        // 1) Web Share API con archivo SOLO si el cliente puede compartir archivos
        //    Y estamos en un contexto táctil/Telegram. En escritorio el share se intenta
        //    tras el await del fetch, lo que suele invalidar el user-gesture (NotAllowedError);
        //    por eso ahí vamos directo a la descarga, que es lo que el usuario espera.
        const puedeCompartirArchivo = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        const esTactil = !!(tg?.initData) || (navigator.maxTouchPoints > 0);
        if (puedeCompartirArchivo && esTactil) {
          try {
            await navigator.share({ files: [file], title: "Mis estadísticas", text: "Mi resumen de apuestas 📊" });
            haptic("success");
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;  // el usuario canceló
            // si share falla por otra razón (gesto expirado, no permitido) → descargamos
          }
        }
        // 2) Fallback / escritorio: descargar el PNG.
        descargar(blob);
      } catch (e) {
        notify("Error de conexión al generar la imagen.");
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = txt; }
        _sharing = false;
      }
    }

    /* ════════════════════════════════════════════════════════════════
       TAB GESTIÓN — CRUD completo + análisis de ticket con IA
       ════════════════════════════════════════════════════════════════ */

    let _editRowId = null;
    // Recuerda desde qué pestaña (y, si es el calendario, qué día) se abrió la
    // edición/borrado, para volver ahí en vez de saltar siempre a Gestión.
    let _editReturnTab = "apuestas", _editReturnDay = null;
    function _rememberEditOrigin() {
      _editReturnTab = tabActual;
      _editReturnDay = tabActual === "calendario" ? calDiaSel : null;
    }
    function _returnToEditOrigin() {
      showTab(_editReturnTab);
      if (_editReturnTab === "calendario" && _editReturnDay) calSelectDay(_editReturnDay);
    }

    // Todo bet trae `row_id` (id de Postgres); el fallback posicional (i+1) solo
    // cubre datos legacy sin ese campo. Misma convención usada por openModal().
    function _rowIdOf(a, i) { return a.row_id ?? (i + 1); }
    function _findApuestaByRowId(rowId) {
      if (!DATA?.apuestas) return null;
      return DATA.apuestas.find((a, i) => _rowIdOf(a, i) === rowId) || null;
    }

    // Tarjeta con editar/eliminar para el detalle de día del Calendario (INV-MINI-31).
    function renderGCard(a, sinFecha) {
      const rowId = _rowIdOf(a, DATA.apuestas.indexOf(a));
      const stCls = a.status === "win" ? "win" : a.status === "loss" ? "loss" : a.status === "void" ? "void" : "pend";
      const stLbl = { win: "Ganada", loss: "Perdida", void: "Nula" }[a.status] || "Pendiente";
      const gStr = a.status === "win" ? ` · <span class="green">${fmts(netoDe(a))}</span>` : a.status === "loss" ? ` · <span class="red">${fmt(netoDe(a))}</span>` : "";
      // INV-XCUT-16: CLV visible en la tarjeta si la apuesta tiene cierre registrado.
      const clvStr = (typeof a.clv === "number")
        ? ` · <span style="color:${a.clv >= 0 ? "var(--win)" : "var(--loss)"}">CLV ${a.clv >= 0 ? "+" : ""}${(a.clv * 100).toFixed(1)}%</span>` : "";
      const evTxtG = _evRefTexto(a);
      const evStr = evTxtG ? ` · <span style="color:${evTxtG.color}">${evTxtG.html}</span>` : "";
      // INV-MINI-57: misma fila que Resumen e Historial: Vencida junto al nombre y Liquidar si está pendiente.
      const pendG = stCls === "pend", vencG = pendG && _diaDe(a) && _diaDe(a) < _hoyMx();
      const lblG = esc((a.equipo2 || "").startsWith("PARLAY") ? _parlayLbl(a) : partidoDe(a));
      const dotG = vencG ? "Pendiente, vencida" : stLbl;
      return `<div class="g-card">
      <div class="g-card-head">
        <div class="g-main">
          <div class="bet-dot ${stCls}" title="${dotG}" role="img" aria-label="${dotG}">${_marcaEstado(a)}</div>
          <div style="min-width:0">
            <div class="g-teams">${_liqFallidas.has(rowId) ? `<span class="tag-fallo" data-fallo="${rowId}">No se guardó</span>` : ""}${lblG}</div>
            <div class="g-meta">${a.fecha_partido && !sinFecha ? `<span class="nowrap">${_fechaVenc(a, esc(_fechaLarga(a.fecha_partido)))}</span> · ` : ""}${_depMeta(a)} · ${_queMetaDe(a)} @ ${esc(String(a.cuota || ""))}<br>${fmt(a.monto)}${gStr}${clvStr}${evStr}</div>
            ${_origenLink(a, lblG)}${suspensionHtml(a)}
          </div>
        </div>
        <div class="g-actions">
          ${pendG && rowId != null ? `<button class="bet-act" data-action="liquidar" data-rowid="${rowId}" aria-label="Liquidar ${lblG}">Liquidar</button>` : ""}
          <button class="btn-edit" data-action="edit-bet" data-rowid="${rowId}" aria-label="Editar ${lblG}" title="Editar">${ico("edit")}</button>
        </div>
      </div>
    </div>`;
    }

    /* ── Viewport helper ── */
    function getVH() {
      if (tg?.viewportStableHeight && tg.viewportStableHeight > 100) return tg.viewportStableHeight;
      if (window.visualViewport) return window.visualViewport.height;
      return window.innerHeight;
    }

    /* ── Ajusta el sheet cuando el teclado abre/cierra ── */
    function syncModalToViewport() {
      const sheet = document.getElementById("mSheet");
      if (!sheet) return;
      // En desktop (≥768px) el CSS ya maneja max-height con min(88vh,700px); no sobreescribir.
      if (window.matchMedia("(min-width:768px)").matches) return;
      const vh = window.visualViewport ? window.visualViewport.height : getVH();
      sheet.style.maxHeight = Math.floor(vh * 0.94) + "px";
    }

    // ── MainButton nativo de Telegram para la acción primaria del modal ──
    // Si está disponible, sustituye al botón propio (que queda como fallback fuera
    // de Telegram). Ambos disparan submitBet().
    let _mainBtnHandler = null;
    function _setupMainButton(text, onTap = () => submitBet(), formBtnId = "mSubmitBtn") {
      const mb = tg?.MainButton;
      // Fuera del cliente de Telegram, telegram-web-app.js igual crea el objeto
      // MainButton, pero .show() no dibuja nada. Gating por initData (real Telegram)
      // para no ocultar el botón del formulario en navegador/web-session.
      if (!mb || !tg?.initData) return; // sin Telegram real: se conserva el botón del formulario
      const inForm = document.getElementById(formBtnId);
      if (inForm) inForm.style.display = "none";
      mb.setText(text);
      if (_mainBtnHandler) { try { mb.offClick(_mainBtnHandler); } catch (_) {} }
      _mainBtnHandler = onTap;
      mb.onClick(_mainBtnHandler);
      try { mb.enable(); mb.hideProgress(); } catch (_) {}
      mb.show();
    }
    function _teardownMainButton() {
      const mb = tg?.MainButton;
      if (!mb) return;
      try { mb.hideProgress(); } catch (_) {}
      if (_mainBtnHandler) { try { mb.offClick(_mainBtnHandler); } catch (_) {} _mainBtnHandler = null; }
      mb.hide();
    }
    function openModal(rowId) {
      _editRowId = rowId;
      _rememberEditOrigin();
      const a = (rowId !== null) ? (_findApuestaByRowId(rowId) || {}) : {};
      const v = {
        eq1: a.equipo1 || "", eq2: a.equipo2 || "", tipo: a.tipo || "", cuota: a.cuota || "",
        monto: a.monto || (rowId === null ? "1" : ""), dep: a.deporte || "", liga: a.liga || "",
        fecha: a.fecha_partido || "",
        hora: a.hora_partido || "",
        status: a.status || "pending",
      };
      
      // Deportes ya usados en este canal: sugerencias para no fragmentar filtros
      // («Fútbol» frente a «Football»). Texto libre igualmente permitido.
      const deportes = [...new Set((DATA?.apuestas || []).map(x => String(x.deporte || "").trim()).filter(Boolean))].sort().slice(0, 60);
      // INV-MINI-57: los tipos que ya usaste, los más frecuentes primero (sugerencias, no obligatorio).
      const _frecTipo = new Map();
      (DATA?.apuestas || []).forEach(x => { const t = String(x.tipo || "").trim(); if (t && !String(x.equipo2 || "").startsWith("PARLAY")) _frecTipo.set(t, (_frecTipo.get(t) || 0) + 1); });
      const tiposUsados = [..._frecTipo.entries()].sort((p, q) => q[1] - p[1]).slice(0, 40).map(e => e[0]);
      const legs = Array.isArray(a.legs) ? a.legs : [];
      const legsRO = rowId !== null && legs.length ? `<div class="m-legs-ro"><div class="m-label">Patas (solo lectura)</div>${legs.map((p, i) =>
        `<div class="m-leg-ro">${_pataLinea(p, i)}</div>`).join("")}</div>` : "";
      const notasOrig = String(a.notas || "");
      // INV-MINI-60: en un parlay ya guardado, «Equipo 1/2» llevan la codificación interna
      // («Parlay» / «PARLAY x3»). No se enseñan como campos editables: se dicen en solo lectura.
      const _nPatas = legs.length || parseInt((String(v.eq2).match(/x\s*(\d+)/i) || [])[1], 10) || 0;
      const _parlayEdit = rowId !== null && /^parlay\b/i.test(String(v.eq2)) ? (_nPatas ? `Parlay de ${_nPatas}` : "Parlay") : "";
      // INV-MINI-61: con patas de varios deportes, el deporte se dice en solo lectura («Multideporte»).
      const _multiDep = !!_parlayEdit && new Set(legs.map(p => p.deporte).filter(Boolean)).size > 1;
      const unidadHint = esc(fmtEq(1).replace("≈ ", ""));

      _openSheet(`
    <div class="m-sheet" id="mSheet">
      <div class="m-handle" aria-hidden="true"></div>
      <div class="m-head">
        <div class="m-title">
          <span id="mTitle">${rowId === null ? "Nueva apuesta" : "Editar apuesta"}</span>
          <button class="m-close" data-action="close-modal" aria-label="Cerrar">${ico("x")}</button>
        </div>
      </div>
      <div class="m-body">
        ${rowId === null ? `
        <div class="u-zone" id="uZone" role="button" tabindex="0"
             data-action="trigger-upload" data-dropzone>
          <div class="u-icon">${ico("image")}</div>
          <div class="u-text">Foto del ticket: rellena el formulario sola</div>
          <div class="u-sub">Toca para elegir la imagen o arrástrala aquí</div>
        </div>
        <input id="uInput" type="file" accept="image/*" hidden data-action="upload-image">
        <div class="u-analyzing" id="uAn" role="status">Leyendo el ticket…</div>

        <label class="m-switch-row" for="mEsParlay">
          <span>Es parlay o acumulador</span>
          <input type="checkbox" id="mEsParlay" class="m-switch" role="switch">
        </label>`: ""}
        ${legsRO}

        <!-- Campos apuesta simple (ocultos en modo parlay) -->
        <div id="simpleFields">
          ${_parlayEdit ? `<div class="m-group"><div class="m-label">Partido</div><div class="m-ro">${esc(_parlayEdit)}</div></div>` : ""}
          <div class="m-row"${_parlayEdit ? " hidden" : ""}>
            <div class="m-group"><label class="m-label" for="mEq1">Equipo 1</label><input id="mEq1" class="m-input" value="${esc(v.eq1)}" placeholder="ej. Real Madrid" autocomplete="off"></div>
            <div class="m-group"><label class="m-label" for="mEq2">Equipo 2</label><input id="mEq2" class="m-input" value="${esc(v.eq2)}" placeholder="ej. Barcelona" autocomplete="off"></div>
          </div>
          <div class="m-group"><label class="m-label" for="mTipo">Tipo de apuesta</label><input id="mTipo" class="m-input" value="${esc(v.tipo)}" placeholder="ej. Ganador o Más de 2.5" list="mTipoList" autocomplete="off"${v.tipo && mercadoEs(v.tipo) !== v.tipo ? ' aria-describedby="mTipoEs"' : ""}><datalist id="mTipoList">${tiposUsados.map(t => `<option value="${esc(t)}"></option>`).join("")}</datalist>${v.tipo && mercadoEs(v.tipo) !== v.tipo ? `<div class="m-tipo-es" id="mTipoEs">En la app: ${esc(mercadoEs(v.tipo))}</div>` : ""}</div>
        </div>

        <!-- Sección Parlay (visible solo en modo parlay) -->
        <div id="parlaySection" hidden>
          <div class="m-parlay">
            <div class="m-parlay-title">Picks del parlay</div>
            <div id="picksContainer"></div>
            <button type="button" class="m-add-pick" data-action="add-parlay-pick">${ico("plus", "ico-sm")}Agregar pick</button>
          </div>
          <div class="m-group">
            <label class="m-label" for="mCuotaTotal">Cuota total</label>
            <div class="m-inline">
              <input id="mCuotaTotal" class="m-input" type="text" inputmode="decimal" placeholder="Se calcula sola">
              <button type="button" class="m-inline-btn" data-action="calc-cuota">Calcular</button>
            </div>
            <div id="cuotaAutoMsg" class="m-help" role="status" hidden></div>
          </div>
        </div>

        <!-- Cuota (solo apuesta simple) y unidades (un solo campo para simple y parlay) en la misma fila -->
        <div class="m-row">
          <div class="m-group" id="mCuotaWrap"><label class="m-label" for="mCuota">Cuota</label><input id="mCuota" class="m-input" type="text" inputmode="decimal" value="${esc(String(v.cuota))}" placeholder="ej. 1.85" autocomplete="off"></div>
          <div class="m-group"><label class="m-label" for="mMonto">Unidades <span class="m-hint">(1u = ${unidadHint})</span></label><input id="mMonto" class="m-input" type="text" inputmode="decimal" value="${esc(String(v.monto))}" placeholder="ej. 1" autocomplete="off"></div>
        </div>

        <!-- Campos comunes (deporte, liga, fecha, hora) -->
        <div class="m-row">
          ${_multiDep ? `<div class="m-group"><div class="m-label">Deporte</div><div class="m-ro">Multideporte</div><input id="mDep" type="hidden" value="${esc(v.dep)}"></div>` : `<div class="m-group"><label class="m-label" for="mDep">Deporte</label><input id="mDep" class="m-input" value="${esc(v.dep)}" placeholder="ej. Fútbol" list="mDepList" autocomplete="off"><datalist id="mDepList">${deportes.map(d => `<option value="${esc(d)}"></option>`).join("")}</datalist></div>`}
          <div class="m-group"><label class="m-label" for="mLiga">Liga <span class="m-hint">(opcional)</span></label><input id="mLiga" class="m-input" value="${esc(v.liga)}" autocomplete="off"></div>
        </div>
        <div class="m-group">
          <label class="m-label" for="mFecha">Fecha y hora del partido</label>
          <div class="m-date-row">
            ${rowId === null ? `<button type="button" class="m-now-btn" data-action="set-fecha-now">Ahora</button>` : ""}
            <input id="mFecha" class="m-input" type="date" value="${esc(v.fecha)}">
            <input id="mHora" class="m-input m-hora" type="time" value="${esc(v.hora)}" aria-label="Hora del partido">
          </div>
          <input id="mNotas" type="hidden" value="">
        </div>
        <div class="m-group">
          <label class="m-label" for="mNotasVisible">Notas <span class="m-hint">(opcional)</span></label>
          <input id="mNotasVisible" class="m-input" value="${esc(notasOrig)}" data-orig="${esc(notasOrig)}" autocomplete="off">
        </div>
        ${rowId !== null ? `
        <div class="m-group"><label class="m-label" for="mStatus">Resultado</label>
          <select id="mStatus" class="m-input">
            <option value="pending" ${v.status === "pending" ? "selected" : ""}>Pendiente</option>
            <option value="win"     ${v.status === "win" ? "selected" : ""}>Ganada</option>
            <option value="loss"    ${v.status === "loss" ? "selected" : ""}>Perdida</option>
            <option value="void"    ${v.status === "void" ? "selected" : ""}>Nula</option>
          </select></div>
        <div class="m-zona-borrar"><button type="button" class="link-btn m-del" data-action="delete-bet" data-rowid="${rowId}" data-label="${esc((a.equipo2 || "").startsWith("PARLAY") ? _parlayLbl(a) : partidoDe(a))}">${ico("trash", "ico-sm")}Borrar esta apuesta</button></div>`: ""}
      </div>
      <div class="m-foot">
        <div class="m-err" id="mErr" role="alert"></div>
        <button class="m-submit" id="mSubmitBtn" data-action="submit-bet">${rowId === null ? "Registrar apuesta" : "Guardar cambios"}</button>
      </div>
    </div>`);
      _setupMainButton(rowId === null ? "Registrar apuesta" : "Guardar cambios");
    }

    /* ── Hoja modal común (alta/edición y valor de la unidad) ──
       Diálogo accesible: role=dialog + aria-modal, foco dentro, Esc y BackButton de
       Telegram cierran la hoja (no la mini-app), el fondo queda inert, y si hay
       cambios sin guardar se pide confirmación antes de perderlos. */
    let _sheetDirty = false, _sheetReturnFocus = null;
    function _openSheet(sheetHtml) {
      _sheetReturnFocus = document.activeElement;
      _sheetDirty = false;
      document.getElementById("gModal").innerHTML =
        `<div class="m-overlay" id="mOverlay" role="dialog" aria-modal="true" aria-labelledby="mTitle">${sheetHtml}</div>`;
      ["app", "bottomNav"].forEach(id => document.getElementById(id)?.setAttribute("inert", ""));
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", syncModalToViewport);
        window.visualViewport.addEventListener("scroll", syncModalToViewport);
      }
      syncModalToViewport();
      try { tg?.BackButton?.show(); } catch (_) {}
      // Foco en la hoja (no en un input: abriría el teclado del teléfono sin pedirlo).
      const sheet = document.getElementById("mSheet");
      if (sheet) { sheet.setAttribute("tabindex", "-1"); sheet.focus({ preventScroll: true }); }
      // INV-MINI-59: Tab y Mayús+Tab dan la vuelta dentro de la hoja (diálogo modal).
      document.getElementById("mOverlay")?.addEventListener("keydown", e => {
        if (e.key !== "Tab" || !sheet) return;
        const f = [...sheet.querySelectorAll('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')].filter(x => {
          if (!x.getClientRects().length) return false;
          // Dentro de un desplegable cerrado solo cuenta su propio título.
          for (let d = x.parentElement?.closest("details"); d && sheet.contains(d); d = d.parentElement?.closest("details")) {
            if (!d.open && !(x.tagName === "SUMMARY" && x.parentElement === d)) return false;
          }
          return true;
        });
        if (!f.length) return;
        const ini = f[0], fin = f[f.length - 1], act = document.activeElement;
        if (e.shiftKey && (act === ini || act === sheet || !sheet.contains(act))) { e.preventDefault(); fin.focus(); }
        else if (!e.shiftKey && (act === fin || !sheet.contains(act))) { e.preventDefault(); ini.focus(); }
      });
    }
    function _markSheetDirty() {
      if (_sheetDirty) return;
      _sheetDirty = true;
      try { tg?.enableClosingConfirmation?.(); } catch (_) {}
    }
    // Cierre pedido por el usuario (overlay, Esc, BackButton, ✕): confirma si hay cambios.
    function requestCloseModal() {
      if (!document.getElementById("mOverlay")) return;
      if (!_sheetDirty) { closeModal(); return; }
      _confirmar("¿Descartar lo que escribiste en el formulario?", ok => { if (ok) closeModal(); });
    }
    // Confirmación nativa de Telegram si existe (window.confirm no siempre funciona en su iframe).
    function _confirmar(msg, cb) {
      if (tg?.initData && typeof tg.showConfirm === "function") { try { tg.showConfirm(msg, cb); return; } catch (_) {} }
      cb(window.confirm(msg));
    }
    function _avisar(msg) {
      if (tg?.initData && typeof tg.showAlert === "function") { try { tg.showAlert(msg); return; } catch (_) {} }
      window.alert(msg);
    }
    // Número escrito con coma o punto («1,85» o «1.85»); NaN si no es un número.
    function _num(v) { return parseFloat(String(v ?? "").trim().replace(",", ".")); }

    // archivo: index.html
    function closeModal() {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", syncModalToViewport);
        window.visualViewport.removeEventListener("scroll", syncModalToViewport);
      }
      _teardownMainButton();
      document.getElementById("gModal").innerHTML = "";
      ["app", "bottomNav"].forEach(id => document.getElementById(id)?.removeAttribute("inert"));
      try { tg?.BackButton?.hide(); } catch (_) {}
      try { tg?.disableClosingConfirmation?.(); } catch (_) {}
      _sheetDirty = false;
      _editRowId = null;
      _parlayPicks = [];  // ← limpiar picks al cerrar
      _ocrCombinadaPicks = [];
      const back = _sheetReturnFocus; _sheetReturnFocus = null;
      if (back && document.contains(back)) { try { back.focus({ preventScroll: true }); } catch (_) {} }
      const av = _avisoPendiente; _avisoPendiente = null;
      if (av && _liqFallidas.size) _toastAccion(av.msg, av.etiqueta, av.fn, 0);
    }

    /* ── Valor de la unidad (INV-MINI-43 / INV-XCUT-22) ──
       Todo se lleva en unidades; aquí el owner fija cuánto dinero es 1u en ESTE canal.
       "Recalcular" convierte el historial (monto ÷ valor nuevo); "Mantener" deja las
       unidades ya registradas y solo las apuestas nuevas usan el valor nuevo. */
    function openUnidadModal() {
      if (!_isAuthed()) return;
      const u = unidad();
      const neto = DATA?.resumen?.neto;
      _openSheet(`
    <div class="m-sheet" id="mSheet">
      <div class="m-handle" aria-hidden="true"></div>
      <div class="m-head"><div class="m-title"><span id="mTitle">Valor de la unidad</span>
        <button class="m-close" data-action="close-modal" aria-label="Cerrar">${ico("x")}</button></div></div>
      <div class="m-body">
        <p class="unit-help">Las estadísticas de este canal se llevan en <b>unidades</b>. Aquí defines cuánto dinero es 1u: se usa para convertir el importe de los tickets y para mostrar el equivalente en dinero.</p>
        <div class="m-group"><label class="m-label" for="uValor">1 unidad = (${esc(u.moneda)})</label>
          <input id="uValor" class="m-input" type="text" inputmode="decimal" value="${esc(String(u.valor))}" data-unidad-input></div>
        <fieldset class="m-group u-seg-wrap">
          <legend class="m-label">Las apuestas ya registradas</legend>
          <div class="u-seg" aria-describedby="uModoHelp">
            <label class="u-seg-opt"><input type="radio" name="uModo" value="mantener" checked data-unidad-input><span>Mantener</span></label>
            <label class="u-seg-opt"><input type="radio" name="uModo" value="reescalar" data-unidad-input><span>Recalcular</span></label>
          </div>
          <p class="u-seg-help" id="uModoHelp">${_uModoHelp(false)}</p>
        </fieldset>
        <div class="unit-preview" id="uPreview">${_unidadPreview(u.valor, false, neto)}</div>
      </div>
      <div class="m-foot">
        <div class="m-err" id="mErr"></div>
        <button class="m-submit" id="uSaveBtn" data-action="save-unidad">Guardar</button>
      </div>
    </div>`);
      // INV-MINI-62: en Telegram, Guardar va en el botón nativo, como en la hoja de la apuesta.
      _setupMainButton("Guardar", () => saveUnidad(), "uSaveBtn");
    }
    // INV-MINI-55: liquidar en un toque. PUT parcial ({status_final, cuota, monto}); el bot
    // calcula la ganancia con la cuota y el monto guardados (FIX-GANANCIA / INV-DB-17).
    function openLiquidar(rowId) {
      const a = _findApuestaByRowId(rowId);
      if (!a) { openModal(rowId); return; }
      _rememberEditOrigin();
      const esParlay = (a.equipo2 || "").startsWith("PARLAY");
      const nombre = esc(esParlay ? _parlayLbl(a) : partidoDe(a));
      // INV-MINI-60: las tres opciones en la misma base, el neto, y debajo lo que se recibe.
      const _c = parseFloat(a.cuota), _m = parseFloat(a.monto) || 0;
      const subWin = (_c > 0 && _m > 0) ? `${fmts(_m * (_c - 1))} · recibes ${fmt(_c * _m)}` : "neto según la cuota";
      // INV-MINI-57: se ve QUÉ se apostó (mercado, lado, patas) antes de decidir el resultado.
      const mercado = esParlay ? "" : mercadoHtml(formatTipoApuesta(a));
      const ctx = [a.deporte, a.liga].filter(Boolean).map(esc).join(" · ");
      const legs = Array.isArray(a.legs) ? a.legs : [];
      const patas = legs.length ? `<ol class="liq-patas">${legs.map(p => `<li>${(p.equipo1 || p.equipo2) ? `${esc(partidoDe(p))} · ` : ""}<b>${mercadoHtml(p.tipo_apuesta || "—")}</b>${p.cuota ? ` @ ${esc(String(p.cuota))}` : ""}</li>`).join("")}</ol>` : "";
      const op = (res, letra, txt, sub) => `<button class="liq-op liq-${res}" data-action="liquidar-res" data-rowid="${rowId}" data-res="${res}"><span class="bet-dot ${res === "void" ? "void" : res}" aria-hidden="true">${letra}</span><span class="liq-txt"><b>${txt}</b><small>${sub}</small></span></button>`;
      _openSheet(`
    <div class="m-sheet" id="mSheet">
      <div class="m-handle" aria-hidden="true"></div>
      <div class="m-head"><div class="m-title"><span id="mTitle">Liquidar</span>
        <button class="m-close" data-action="close-modal" aria-label="Cerrar">${ico("x")}</button></div></div>
      <div class="m-body">
        <div class="liq-bet"><b>${nombre}</b>${mercado ? `<span class="liq-mercado">${mercado}</span>` : ""}<span>${ctx ? `${ctx} · ` : ""}${fmt(a.monto)} @ ${esc(String(a.cuota || "—"))} · ${esc(_fechaLarga(a.fecha_partido || a.fecha))}</span>${patas}${_origenLink(a, nombre)}</div>
        <div class="liq-ops" role="group" aria-label="Resultado">
          ${op("win", "G", "Ganada", subWin)}
          ${op("loss", "P", "Perdida", `${fmt(-Math.abs(_m))} · recibes 0u`)}
          ${op("void", "N", "Nula", `${fmt(0)} · se devuelve ${fmt(_m)}`)}
        </div>
        <button class="link-btn liq-edit" data-action="edit-bet" data-rowid="${rowId}">Editar todos los datos</button>
      </div>
      <div class="m-foot"><div class="m-err" id="mErr" role="alert"></div></div>
    </div>`);
    }
    let _liquidando = false;
    async function liquidarComo(rowId, res, porTeclado) {
      if (!_isAuthed()) { showErr("Inicia sesión para usar esta función."); return; }
      if (!["win", "loss", "void"].includes(res)) return;
      const a = _findApuestaByRowId(rowId);
      if (!a) return;
      if (res === "win" && !(parseFloat(a.cuota) > 0 && parseFloat(a.monto) > 0)) {
        showErr("A esta apuesta le falta la cuota o las unidades: complétalas en «Editar todos los datos».");
        return;
      }
      // INV-MINI-56: deshacer. El bot no sabe devolver una apuesta a pendiente (la ganancia
      // guardada se queda y el menú de Telegram no la recupera), así que el PUT espera 6 s:
      // «Deshacer» lo cancela; si la app se cierra antes, se envía al momento (keepalive).
      // INV-MINI-58: las que se marcan seguidas forman una tanda; cada una reinicia el plazo y un
      // solo «Deshacer» las devuelve todas. Volver a tocar otra letra en la misma fila la cambia.
      const payload = { status_final: res.charAt(0).toUpperCase() + res.slice(1), cuota: String(a.cuota || ""), monto: String(a.monto || "") };
      const nombre = (a.equipo2 || "").startsWith("PARLAY") ? _parlayLbl(a) : partidoDe(a);
      haptic("success");
      closeModal();
      // INV-MINI-57: la fila cambia ya (letra del resultado, botón desactivado) y el aviso
      // dice qué apuesta fue; «Deshacer» la devuelve tal cual estaba.
      const p = { rowId, payload, res, nombre };
      _toastAccionCerrar(false);
      const i = _liqLote.findIndex(x => x.rowId === rowId);
      if (i >= 0) _liqLote[i] = p; else _liqLote.push(p);
      _liqFallidas.delete(rowId);
      document.querySelectorAll(`.tag-fallo[data-fallo="${rowId}"]`).forEach(t => t.remove());
      _marcarFila(rowId, res);
      _actualizarPendMeta();
      _avisoLote(porTeclado);
    }
    const LIQ_DESHACER_MS = 6000;
    let _liqLote = [];
    const _LIQ_LBL = { win: ["G", "Ganada"], loss: ["P", "Perdida"], void: ["N", "Nula"] };
    function _avisoLote(enfocar) {
      const lote = _liqLote.slice();
      if (!lote.length) return;
      const msg = lote.length === 1 ? `${_LIQ_LBL[lote[0].res][1]}: ${lote[0].nombre}`
        : `${lote.length} liquidadas: ${["win", "loss", "void"].map(r => { const n = lote.filter(x => x.res === r).length; return n ? `${n} ${_LIQ_LBL[r][0]}` : ""; }).filter(Boolean).join(" · ")}`;
      _toastAccion(msg, lote.length === 1 ? "Deshacer" : "Deshacer todas", () => {
        const deshechas = _liqLote.splice(0);
        deshechas.forEach(x => _desmarcarFila(x.rowId));
        _actualizarPendMeta();
        haptic("light"); _toast(deshechas.length === 1 ? "Sin cambios: sigue pendiente" : `Sin cambios: siguen pendientes las ${deshechas.length}`);
        const ult = deshechas[deshechas.length - 1];
        if (enfocar && ult) document.querySelector(`[data-action="liquidar"][data-rowid="${ult.rowId}"], .liq-lote[data-rowid="${ult.rowId}"] button`)?.focus();
      }, LIQ_DESHACER_MS, () => _enviarLiquidacion(), enfocar);
    }
    // Cuenta de la tarjeta Pendientes, sin las que esperan en la tanda.
    function _pendMetaTxt() {
      const enLote = new Set(_liqLote.map(x => x.rowId));
      const pend = DATA.apuestas.filter(a => !["win", "loss", "void"].includes(a.status) && !enLote.has(a.row_id));
      return `${pend.length} sin liquidar · ${fmt(pend.reduce((s, a) => s + (Number(a.monto) || 0), 0))}`;
    }
    function _actualizarPendMeta() { if (DATA) document.querySelectorAll("[data-pend-meta]").forEach(el => { el.textContent = _pendMetaTxt(); }); }
    const _filaDeBoton = btn => btn.closest(".bet-item, .wl-row, tr, .g-card");
    function _marcarFila(rowId, res) {
      const [letra, lbl] = _LIQ_LBL[res];
      document.querySelectorAll(`[data-action="liquidar"][data-rowid="${rowId}"], .liq-lote[data-rowid="${rowId}"]`).forEach(btn => {
        if (btn.classList.contains("liq-lote")) {
          btn.querySelectorAll("button").forEach(b => { const on = b.dataset.res === res; b.classList.toggle("liq-sel", on); b.setAttribute("aria-pressed", String(on)); });
        } else {
          if (!("liqTxt" in btn.dataset)) { btn.dataset.liqTxt = btn.textContent; btn.dataset.liqAria = btn.getAttribute("aria-label") || ""; }
          btn.disabled = true; btn.textContent = lbl; btn.setAttribute("aria-label", `${lbl}, guardando`);
        }
        const fila = _filaDeBoton(btn), dot = fila?.querySelector(".bet-dot");
        fila?.classList.add("liq-marcada");
        // INV-MINI-62: mientras corre el deshacer, la fila ya dice lo que deja, no «cobro posible».
        const sub = fila?.querySelector(".bet-sub, .wl-stake"), ap = _findApuestaByRowId(rowId);
        if (sub && ap) {
          if (!("liqSub" in sub.dataset)) sub.dataset.liqSub = sub.innerHTML;
          const c = parseFloat(ap.cuota), m = parseFloat(ap.monto) || 0;
          sub.textContent = res === "win" ? (c > 0 ? `neto ${fmts(m * (c - 1))}` : "ganada") : res === "loss" ? `neto ${fmts(-m)}` : "se devuelve lo apostado";
        }
        if (dot) {
          if (!dot.dataset.liqOrig) dot.dataset.liqOrig = JSON.stringify([dot.className, dot.textContent, dot.getAttribute("aria-label") || "", dot.title || ""]);
          dot.className = `bet-dot ${res}`; dot.textContent = letra; dot.setAttribute("aria-label", lbl); dot.title = lbl;
        }
      });
    }
    function _desmarcarFila(rowId) {
      document.querySelectorAll(`[data-action="liquidar"][data-rowid="${rowId}"], .liq-lote[data-rowid="${rowId}"]`).forEach(btn => {
        if (btn.classList.contains("liq-lote")) btn.querySelectorAll("button").forEach(b => { b.classList.remove("liq-sel"); b.setAttribute("aria-pressed", "false"); });
        btn.disabled = false;
        if ("liqTxt" in btn.dataset) { btn.textContent = btn.dataset.liqTxt; btn.setAttribute("aria-label", btn.dataset.liqAria); delete btn.dataset.liqTxt; delete btn.dataset.liqAria; }
        const fila = _filaDeBoton(btn), dot = fila?.querySelector(".bet-dot");
        fila?.classList.remove("liq-marcada");
        const sub = fila?.querySelector(".bet-sub, .wl-stake");
        if (sub && "liqSub" in sub.dataset) { sub.innerHTML = sub.dataset.liqSub; delete sub.dataset.liqSub; }
        if (dot?.dataset.liqOrig) {
          const [c, t, l, ti] = JSON.parse(dot.dataset.liqOrig);
          dot.className = c; dot.textContent = t; dot.setAttribute("aria-label", l); dot.title = ti;
          delete dot.dataset.liqOrig;
        }
      });
    }
    async function _enviarLiquidacion(alSalir) {
      if (!_liqLote.length) return;
      const lote = _liqLote.splice(0);
      const opts = p => ({ method: "PUT", headers: apiHeaders(), body: JSON.stringify(p.payload) });
      if (alSalir) { lote.forEach(p => { try { fetch(`${API_URL}/api/bets/${p.rowId}`, { ...opts(p), keepalive: true }); } catch (_) {} }); return; }
      _liquidando = true;
      const fallidas = [];
      try {
        // Una a una: el bot recalcula stats en cada PUT y así ninguna pisa a otra.
        for (const p of lote) {
          try {
            const resp = await fetchConTimeout(`${API_URL}/api/bets/${p.rowId}`, opts(p));
            const j = await safeJson(resp);
            if (!j.ok) throw new Error(j.error || `Error ${resp.status}`);
            _liqFallidas.delete(p.rowId);
            document.querySelectorAll(`.tag-fallo[data-fallo="${p.rowId}"]`).forEach(t => t.remove());
          } catch (err) { fallidas.push({ p, err }); _liqFallidas.set(p.rowId, p); }
        }
        const ok = lote.length - fallidas.length;
        if (ok) { try { await recargar(); } catch (_) {} }
        // Lo que se marcó mientras tanto, el repintado lo borró: se vuelve a marcar.
        _liqLote.forEach(p => _marcarFila(p.rowId, p.res));
        _actualizarPendMeta();
        if (fallidas.length) {
          haptic("error");
          fallidas.forEach(({ p }) => { _desmarcarFila(p.rowId); _marcarFallida(p.rowId); });
          // INV-MINI-57/58: reintentar es seguro (el PUT fija el resultado, no suma dos veces) y el
          // aviso no caduca: la fila dice «No se guardó» hasta que se reintente.
          const err = fallidas[0].err;
          const motivo = err.name === "AbortError" ? "El servidor tardó demasiado; reintentar no duplica nada." : _errTexto(err);
          const quien = fallidas.length === 1 ? `No se guardó «${fallidas[0].p.nombre}»` : `No se guardaron ${fallidas.length} liquidaciones`;
          _toastAccion(`${quien}. ${motivo}`, "Reintentar", () => {
            fallidas.forEach(({ p }) => { if (!_liqLote.some(x => x.rowId === p.rowId)) _liqLote.push(p); _marcarFila(p.rowId, p.res); });
            _enviarLiquidacion();
          }, 0);
        } else if (ok && !_liqLote.length && !_toastAcc && DATA?.resumen) {
          // INV-MINI-58: cierre del ciclo: cómo quedó el neto tras guardar.
          _toast(`${ok === 1 ? "Guardada" : `Guardadas las ${ok}`}. Neto total: ${fmtsC(DATA.resumen.neto)}`, 3400);
        }
      } finally { _liquidando = false; }
    }
    // La fila que no se guardó lo dice sin esperar al siguiente repintado.
    function _marcarFallida(rowId) {
      document.querySelectorAll(`[data-action="liquidar"][data-rowid="${rowId}"], .liq-lote[data-rowid="${rowId}"]`).forEach(btn => {
        const t = _filaDeBoton(btn)?.querySelector(".bet-teams, .wl-teams, .g-teams, .wl-partido .wl-ellipsis");
        if (t && !t.querySelector(".tag-fallo")) t.insertAdjacentHTML("afterbegin", `<span class="tag-fallo" data-fallo="${rowId}">No se guardó</span>`);
      });
    }
    window.addEventListener("pagehide", () => _enviarLiquidacion(true));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") _enviarLiquidacion(true); });
    function _unidadPreview(valorNuevo, reescalar, neto) {
      const u = unidad(), v = parseFloat(String(valorNuevo).replace(",", "."));
      if (!(v > 0)) return "Escribe un valor mayor que 0.";
      if (neto == null) return `1u = ${esc(u.moneda)}${v.toLocaleString("es-MX")}`;
      const netoNuevo = reescalar ? neto * Number(u.valor) / v : neto;
      const dinero = Math.round(netoNuevo * v);
      return `Tu neto quedaría en <b>${esc(fmts(netoNuevo))}</b> (≈ ${dinero < 0 ? "−" : "+"}${esc(u.moneda)}${Math.abs(dinero).toLocaleString("es-MX")}).`;
    }
    function _uModoHelp(re) {
      return re
        ? "Cada apuesta pasa a monto ÷ valor nuevo. El dinero que representa no cambia. <b>No se puede deshacer.</b>"
        : "Las apuestas ya registradas conservan sus unidades; solo las nuevas usan el valor nuevo.";
    }
    function _syncUnidadPreview() {
      const el = document.getElementById("uPreview"); if (!el) return;
      const val = document.getElementById("uValor")?.value || "";
      const re = document.querySelector('input[name="uModo"]:checked')?.value !== "mantener";
      const h = document.getElementById("uModoHelp"); if (h) h.innerHTML = _uModoHelp(re);
      el.innerHTML = _unidadPreview(val, re, DATA?.resumen?.neto);
    }
    let _unidadConfirmada = false;
    async function saveUnidad() {
      const raw = (document.getElementById("uValor")?.value || "").trim().replace(",", ".");
      const valor = parseFloat(raw);
      if (!(valor > 0) || !isFinite(valor)) { showErr("El valor debe ser un número mayor que 0."); return; }
      const reescalar = document.querySelector('input[name="uModo"]:checked')?.value !== "mantener";
      // Recalcular reescribe TODO el historial y no se puede deshacer: confirmar con la cifra.
      if (reescalar && !_unidadConfirmada) {
        const n = DATA?.apuestas?.length ?? 0;
        _confirmar(`¿Recalcular las unidades de ${n === 1 ? "la apuesta" : `las ${n} apuestas`} de este canal? No se puede deshacer.`, ok => {
          if (!ok) return;
          _unidadConfirmada = true;
          try { saveUnidad(); } finally { _unidadConfirmada = false; }
        });
        return;
      }
      const btn = document.getElementById("uSaveBtn");
      if (btn) { btn.disabled = true; btn.textContent = "Guardando…"; }
      const mb = _mainBtnHandler ? tg?.MainButton : null;
      if (mb) { try { mb.showProgress(); mb.disable(); } catch (_) {} }
      try {
        const resp = await fetch(`${API_URL}/api/config/unidad`, {
          method: "PUT", headers: apiHeaders(), body: JSON.stringify({ valor, reescalar_historial: reescalar }),
        });
        const j = await safeJson(resp);
        if (!j.ok) throw new Error(j.error || `Error ${resp.status}`);
        haptic("success");
        closeModal();
        _toast("Valor de la unidad guardado");
        recargar();
      } catch (err) {
        if (btn) { btn.disabled = false; btn.textContent = "Guardar"; }
        if (mb) { try { mb.hideProgress(); mb.enable(); } catch (_) {} }
        showErr(_errTexto(err));
      }
    }
    // archivo: index.html — funciones del modo Parlay

    let _parlayPicks = [];  // array de picks del parlay actual
    let _ocrCombinadaPicks = [];  // selecciones de una combinada detectada por foto (para enviar como legs)

    function toggleParlay(on) {
      document.getElementById("simpleFields").hidden = on;
      const cw = document.getElementById("mCuotaWrap"); if (cw) cw.hidden = on;
      document.getElementById("parlaySection").hidden = !on;
      if (on && _parlayPicks.length === 0) addParlayPick();
    }

    function addParlayPick() {
      _parlayPicks.push({ equipo1: "", equipo2: "", tipo_apuesta: "", cuota: "", deporte: "", liga: "", fecha_partido: "", hora_partido: "" });
      renderParlayPicks();
    }

    function removeParlayPick(idx) {
      _parlayPicks.splice(idx, 1);
      renderParlayPicks();
    }

    function renderParlayPicks() {
      const container = document.getElementById("picksContainer");
      if (!container) return;
      // Cada campo lleva aria-label con el número de pick (no hay <label> visible por espacio).
      const f = (i, field, ph, extra = "") => `<input class="m-input m-input-sm" placeholder="${ph}" aria-label="Pick ${i + 1}: ${ph}" value="${esc(String(_parlayPicks[i][field] ?? ""))}" data-parlay-idx="${i}" data-parlay-field="${field}" autocomplete="off" ${extra}>`;
      container.innerHTML = _parlayPicks.map((p, i) => `
    <div class="m-pick">
      <div class="m-pick-head">
        <span>Pick ${i + 1}</span>
        ${_parlayPicks.length > 1
          ? `<button type="button" class="m-pick-del" data-action="remove-parlay-pick" data-idx="${i}" aria-label="Quitar el pick ${i + 1}">${ico("x", "ico-sm")}</button>`
          : ""}
      </div>
      <div class="m-pick-row">${f(i, "equipo1", "Equipo 1")}${f(i, "equipo2", "Equipo 2")}</div>
      <div class="m-pick-row">${f(i, "tipo_apuesta", "Tipo (ganador, más de 2.5…)", 'style="flex:2"')}${f(i, "cuota", "Cuota", 'type="text" inputmode="decimal"')}</div>
      <div class="m-pick-row">${f(i, "deporte", "Deporte", 'list="mDepList"')}${f(i, "liga", "Liga")}</div>
      <div class="m-pick-row">${f(i, "fecha_partido", "Fecha", 'type="date"')}${f(i, "hora_partido", "Hora", 'type="time"')}</div>
    </div>
  `).join("");
    }

    function calcCuotaAuto(silencioso) {
      const cuotas = _parlayPicks.map(p => _num(p.cuota)).filter(c => c > 0);
      const msg = document.getElementById("cuotaAutoMsg");
      if (cuotas.length < 2) {
        if (msg && !silencioso) { msg.textContent = "Escribe la cuota de al menos 2 picks para calcular la total."; msg.hidden = false; }
        return;
      }
      const total = cuotas.reduce((a, b) => a * b, 1);
      const el = document.getElementById("mCuotaTotal");
      if (el && !el.value) { el.value = total.toFixed(3); }
      if (msg) { msg.textContent = `Calculada: ${total.toFixed(3)} (producto de ${cuotas.length} cuotas)`; msg.hidden = false; }
    }
    // Fecha LOCAL del teléfono (toISOString daba la de UTC: después de las 18:00 en
    // CDMX ponía el día siguiente con la hora de hoy).
    function setFechaNow() {
      const n = new Date(), p = x => String(x).padStart(2, "0");
      document.getElementById("mFecha").value = `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
      document.getElementById("mHora").value = `${p(n.getHours())}:${p(n.getMinutes())}`;
      _markSheetDirty();
    }

    function handleDrop(e) {
      e.preventDefault(); document.getElementById("uZone").classList.remove("drag");
      const f = e.dataTransfer.files[0]; if (f?.type.startsWith("image/")) analyzeTicket(f);
    }

    // Pre-comprime imagen via canvas. Reduce 5-12MB → <1MB sin pérdida visible para tickets.
    // Re-compresión adaptativa: si el primer preset (1920px q=0.85) excede el umbral,
    // reintenta con presets más agresivos antes de rendirse. Si ningún preset baja
    // del umbral, lanza error local — nunca enviamos un body que el bot rechazaría.
    const _COMPRESS_PRESETS = [
      { maxDim: 1920, quality: 0.85 },
      { maxDim: 1600, quality: 0.75 },
      { maxDim: 1280, quality: 0.70 },
    ];
    // 6MB de blob comprimido. Margen de seguridad bajo el client_max_size=10MB del bot
    // considerando overhead de base64 (×4/3) + envoltura JSON.
    const _MAX_BLOB_BYTES_TO_SEND = 6 * 1024 * 1024;

    async function _compressOnce(file, { maxDim, quality }) {
      const bmp = await createImageBitmap(file).catch(() => null);
      if (!bmp) throw new Error("No se pudo abrir la imagen. Prueba con otra captura.");
      let { width: w, height: h } = bmp;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      w = Math.round(w * scale); h = Math.round(h * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bmp, 0, 0, w, h);
      bmp.close?.();
      const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", quality));
      if (!blob) throw new Error("No se pudo preparar la imagen. Prueba con otra captura.");
      return { blob, dim: { w, h } };
    }

    async function compressImage(file) {
      if (!file || !file.size) throw new Error("El archivo está vacío. Elige otra imagen.");
      let lastBlob = null, lastDim = null, lastPreset = null;
      for (const preset of _COMPRESS_PRESETS) {
        const { blob, dim } = await _compressOnce(file, preset);
        lastBlob = blob; lastDim = dim; lastPreset = preset;
        if (blob.size <= _MAX_BLOB_BYTES_TO_SEND) break;
        console.warn(`[compressImage] preset ${preset.maxDim}px q=${preset.quality} → ${(blob.size / 1024 / 1024).toFixed(2)}MB, reintentando más agresivo`);
      }
      if (lastBlob.size > _MAX_BLOB_BYTES_TO_SEND) {
        throw new Error(`La imagen sigue pesando ${(lastBlob.size / 1024 / 1024).toFixed(1)} MB después de reducirla. Recorta el ticket o usa otra captura.`);
      }
      const b64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.onerror = () => rej(new Error("No se pudo leer la imagen. Prueba con otra captura."));
        r.readAsDataURL(lastBlob);
      });
      return {
        blob: lastBlob,
        b64,
        originalSize: file.size,
        compressedSize: lastBlob.size,
        dim: lastDim,
        preset: lastPreset,
      };
    }

    async function analyzeTicket(file) {
      if (!file) return;
      if (!_isAuthed()) { showErr("Inicia sesión para usar esta función."); return; }
      const an = document.getElementById("uAn"); const uz = document.getElementById("uZone");
      an.style.display = "flex"; uz.style.opacity = "0.5";
      try {
        const { b64 } = await compressImage(file);
        const uTextEl = uz.querySelector(".u-text");
        if (uTextEl) uTextEl.textContent = "Leyendo el ticket…";
        _markSheetDirty();
        const resp = await fetchConTimeout(`${API_URL}/api/analyze-ticket`, { method: "POST", headers: apiHeaders(), body: JSON.stringify({ image_b64: b64 }) }, 90000);
        const j = await safeJson(resp);
        if (!j.ok) throw new Error(j.error || "No se encontró un ticket en la imagen. Prueba con otra foto o rellena el formulario a mano.");
        const d = j.datos;
        const esParlay    = d.es_parlay && Array.isArray(d.picks) && d.picks.length > 1;
        const esCombinada = d.es_combinada && Array.isArray(d.picks) && d.picks.length > 1;
        _ocrCombinadaPicks = [];  // se rellena abajo si el ticket es una combinada

        if (d.equipo1) document.getElementById("mEq1").value = d.equipo1;
        if (d.equipo2) document.getElementById("mEq2").value = d.equipo2;
        if (d.tipo_apuesta) document.getElementById("mTipo").value = d.tipo_apuesta;
        if (d.cuota) document.getElementById("mCuota").value = d.cuota;
        if (d.monto) document.getElementById("mMonto").value = d.monto;
        if (d.deporte) document.getElementById("mDep").value = d.deporte;
        if (d.liga) document.getElementById("mLiga").value = d.liga;
        if (d.fecha_partido) document.getElementById("mFecha").value = d.fecha_partido;
        if (d.hora_partido) document.getElementById("mHora").value = d.hora_partido;

        const mNotasEl = document.getElementById("mNotas");
        if (mNotasEl) mNotasEl.value = d.notas || "";

        if (esParlay) {
          // Cargar TODAS las patas en el editor de parlay y activar el modo parlay,
          // para que al guardar se registre cada pick con todos sus datos (no solo la #1).
          _parlayPicks = d.picks.map(p => ({
            equipo1: p.equipo1 || "", equipo2: p.equipo2 || "",
            tipo_apuesta: p.tipo_apuesta || "", cuota: String(p.cuota || ""),
            deporte: p.deporte || "", liga: p.liga || "",
            fecha_partido: p.fecha_partido || "", hora_partido: p.hora_partido || "",
          }));
          const chkParlay = document.getElementById("mEsParlay");
          if (chkParlay) chkParlay.checked = true;
          toggleParlay(true);          // muestra parlaySection (no añade pick vacío: ya hay picks)
          renderParlayPicks();
          const ctEl = document.getElementById("mCuotaTotal");
          if (ctEl && d.cuota) ctEl.value = String(d.cuota);   // cuota total del ticket
          const picksHtml = d.picks.map((p, i) =>
            `<div style="font-size:12px;padding:3px 0;border-bottom:1px solid var(--border)">
          <b>#${i + 1}</b> ${esc(partidoDe(p))}
          <span style="color:var(--text-2)"> | ${esc(p.tipo_apuesta || "")} @ ${esc(String(p.cuota || ""))}</span>
        </div>`
          ).join("");
          uz.innerHTML = `
        <div class="u-icon">${ico("layers")}</div>
        <div class="u-text" style="color:var(--accent);font-weight:700">
          Parlay · ${d.picks.length} picks · Cuota total: ${esc(String(d.cuota || ""))}
        </div>
        <div style="width:100%;margin-top:8px;text-align:left">${picksHtml}</div>
        <div class="u-sub" style="margin-top:6px">Revisa las unidades y guarda</div>`;
        } else if (esCombinada) {
          // Guardar las selecciones para enviarlas como legs al confirmar (mismo partido).
          _ocrCombinadaPicks = d.picks.map(p => ({ tipo_apuesta: p.tipo_apuesta || "" }));
          const sels = d.picks.map(p => esc(p.tipo_apuesta || "?")).join(" + ");
          uz.innerHTML = `
        <div class="u-icon">${ico("link")}</div>
        <div class="u-text" style="color:var(--accent);font-weight:700">
          Combinada · ${d.picks.length} selecciones · Cuota: ${esc(String(d.cuota || ""))}
        </div>
        <div style="width:100%;margin-top:8px;text-align:left;font-size:12px;padding:4px 0">${sels}</div>
        <div class="u-sub" style="margin-top:6px">Revisa las unidades y guarda</div>`;
        } else {
          uz.innerHTML = `<div class="u-icon">${ico("check")}</div><div class="u-text" style="color:var(--win)">Ticket detectado — revisa los campos</div>`;
        }
      } catch (err) {
        showErr(err.name === "AbortError" ? "La lectura del ticket tardó demasiado. Prueba de nuevo o rellena el formulario a mano." : _errTexto(err));
        uz.style.opacity = "1";
        const uTextEl = uz.querySelector(".u-text");
        if (uTextEl) uTextEl.textContent = "Foto del ticket: rellena el formulario sola";
      }
      finally { an.style.display = "none"; }
    }

    // archivo: index.html
    let _enviando = false;
    async function submitBet() {
      if (!_isAuthed()) { showErr("Inicia sesión para usar esta función."); return; }
      if (_enviando) return;   // doble toque en Guardar / MainButton
      const esParlay = document.getElementById("mEsParlay")?.checked || false;
      const montoN = _num(document.getElementById("mMonto")?.value);
      const monto = isFinite(montoN) ? String(montoN) : "";
      const dep = document.getElementById("mDep")?.value.trim();
      const liga = document.getElementById("mLiga")?.value.trim();
      const fecha = document.getElementById("mFecha")?.value.trim();
      const hora = document.getElementById("mHora")?.value.trim();
      const st = document.getElementById("mStatus")?.value || "pending";
      const notasEl = document.getElementById("mNotasVisible");
      const notasVis = notasEl?.value.trim() || "";
      // Al editar, solo se manda `notas` si cambió: el PUT sobrescribe el campo y un
      // vacío borraba las notas guardadas (incluido el resumen de patas del parlay).
      const notasCambiaron = notasVis !== (notasEl?.dataset.orig || "").trim();

      if (!monto) { showErr("Escribe las unidades apostadas (por ejemplo 1 o 0,5).", "mMonto"); return; }
      if (!(montoN > 0)) { showErr("Las unidades deben ser mayores que 0.", "mMonto"); return; }

      let payload;

      if (esParlay && _editRowId === null) {
        // ── Validar picks ────────────────────────────────────────────────────────
        // Sync picks desde el DOM (por si el usuario escribió sin disparar oninput)
        document.querySelectorAll("#picksContainer [data-parlay-idx]").forEach(inp => {
          const idx = parseInt(inp.dataset.parlayIdx, 10);
          const field = inp.dataset.parlayField;
          if (_parlayPicks[idx] && field) _parlayPicks[idx][field] = (inp.value || "").trim();
        });
        _parlayPicks.forEach(p => { const c = _num(p.cuota); if (c > 0) p.cuota = String(c); });

        const validPicks = _parlayPicks.filter(p => p.equipo1 && p.equipo2 && p.tipo_apuesta && _num(p.cuota) > 0);
        if (validPicks.length < 2) { showErr("Un parlay necesita al menos 2 picks con equipos, tipo y cuota."); return; }

        const cuotaTotal = _num(document.getElementById("mCuotaTotal")?.value) ||
          validPicks.reduce((a, b) => a * _num(b.cuota), 1);

        const notasPicks = validPicks.map((p, i) =>
          `#${i + 1}: ${partidoDe(p)} | ${p.tipo_apuesta} @ ${p.cuota}`
        ).join(" || ");

        const notas = notasVis ? `${notasPicks} || Nota: ${notasVis}` : notasPicks;
        const ganancia = (parseFloat(monto) * cuotaTotal).toFixed(4);   // en u (INV-MINI-43)
        const p0 = validPicks[0];

        payload = {
          equipo1: p0.equipo1,
          equipo2: `PARLAY x${validPicks.length}`,
          tipo_apuesta: "Parlay",
          cuota: String(cuotaTotal.toFixed(3)),
          monto,
          deporte: dep || "Multi",
          liga: liga || "",
          fecha_partido: fecha || "",
          hora_partido: hora || "",
          notas,
          ganancia_potencial: ganancia,
          // INV-BIZ-16: registro estructurado de TODAS las patas (no solo la #1).
          legs: validPicks.map(p => ({
            equipo1: p.equipo1 || "", equipo2: p.equipo2 || "",
            tipo_apuesta: p.tipo_apuesta || "", cuota: p.cuota || "",
            deporte: p.deporte || "", liga: p.liga || "",
            fecha_partido: p.fecha_partido || "", hora_partido: p.hora_partido || "",
          })),
        };

      } else {
        // ── Apuesta simple ───────────────────────────────────────────────────────
        const eq1 = document.getElementById("mEq1")?.value.trim();
        const eq2 = document.getElementById("mEq2")?.value.trim();
        const tipo = document.getElementById("mTipo")?.value.trim();
        const cuotaN = _num(document.getElementById("mCuota")?.value);
        const cuota = cuotaN > 0 ? String(cuotaN) : "";
        const faltan = [!eq1 && "equipo 1", !eq2 && "equipo 2", !tipo && "tipo de apuesta", !cuota && "cuota"].filter(Boolean);
        // INV-MINI-57: cada campo dice lo suyo; el pie solo cuenta cuántos faltan.
        if (faltan.length) {
          showErr(faltan.length === 1 ? "Falta 1 dato: revisa el campo marcado." : `Faltan ${faltan.length} datos: revisa los campos marcados.`, [
            !eq1 && { id: "mEq1", msg: "Escribe el equipo 1 (o el local)." }, !eq2 && { id: "mEq2", msg: "Escribe el equipo 2 (o el visitante)." },
            !tipo && { id: "mTipo", msg: "Escribe qué se apostó, p. ej. Ganador o más de 2.5 goles." }, !cuota && { id: "mCuota", msg: "Escribe la cuota (mayor que 1)." },
          ].filter(Boolean));
          return;
        }

        // Notas del OCR (ocultas) + las que escribe el usuario: antes las del OCR pisaban las suyas.
        const notasOcr = (document.getElementById("mNotas")?.value || "").trim();
        const notas = [notasOcr, notasVis].filter(Boolean).join(" · ");
        payload = { equipo1: eq1, equipo2: eq2, tipo_apuesta: tipo, cuota, monto, deporte: dep || "Otro", liga, fecha_partido: fecha, hora_partido: hora, notas };
        if (_editRowId !== null && !notasCambiaron) delete payload.notas;

        // INV-BIZ-16/17: combinada mismo-partido detectada por foto → registrar sus
        // selecciones como legs (los equipos van al nivel superior). Guardado condicional
        // por si el usuario cambió el tipo tras el OCR.
        if (_ocrCombinadaPicks.length && /combinada/i.test(tipo)) {
          payload.legs = _ocrCombinadaPicks.map(p => ({
            equipo1: eq1 || "", equipo2: eq2 || "",
            tipo_apuesta: p.tipo_apuesta || "", cuota: "",
            deporte: dep || "", liga: liga || "",
            fecha_partido: fecha || "", hora_partido: hora || "",
          }));
        }
      }

      const btn = document.getElementById("mSubmitBtn");
      const originalTxt = btn?.textContent || "";
      _enviando = true;
      if (btn) { btn.disabled = true; btn.textContent = "Guardando…"; }
      const mb = tg?.MainButton;
      if (mb) { try { mb.showProgress(); mb.disable(); } catch (_) {} }

      const _editRowIdGuardado = _editRowId;
      try {
        let resp;
        if (_editRowId === null) {
          resp = await fetchConTimeout(`${API_URL}/api/bets`, { method: "POST", headers: apiHeaders(), body: JSON.stringify(payload) });
        } else {
          if (st !== "pending") {
            payload.status_final = st.charAt(0).toUpperCase() + st.slice(1);
            const cuotaEdit = _num(document.getElementById("mCuota")?.value || "0");
            const montoEdit = montoN;
            if (st === "win") {
              // FIX-GANANCIA: si cuota o monto no son válidos en este momento, no hay
              // forma confiable de calcular el retorno bruto — antes esto mandaba
              // ganancia_real = monto (ganancia $0 silenciosa e incorrecta).
              if (!(cuotaEdit > 0) || !(montoEdit > 0)) {
                _enviando = false;
                if (btn) { btn.disabled = false; btn.textContent = originalTxt; }
                if (mb) { try { mb.hideProgress(); mb.enable(); } catch (_) {} }
                showErr("Completa cuota y unidades válidas antes de marcar como ganada.");
                return;
              }
              // Retorno bruto: unidades × cuota (4 decimales: los importes van en u).
              payload.ganancia_real = String((cuotaEdit * montoEdit).toFixed(4));
            }
            // Convención del sistema (bot.py / postgres.py): loss = -monto, void = 0.
            if (st === "loss") payload.ganancia_real = String((-Math.abs(montoEdit || 0)).toFixed(4));
            if (st === "void") payload.ganancia_real = "0";
          }
          resp = await fetchConTimeout(`${API_URL}/api/bets/${_editRowId}`, { method: "PUT", headers: apiHeaders(), body: JSON.stringify(payload) });
        }
        const j = await safeJson(resp);
        if (!j.ok) throw new Error(j.error || `Error ${resp.status}`);
        _parlayPicks = [];
        _enviando = false;
        haptic("success");
        closeModal();
        _toast(_editRowIdGuardado === null ? "Apuesta registrada" : "Cambios guardados");
        await recargar();
        _returnToEditOrigin();
      } catch (err) {
        _enviando = false;
        haptic("error");
        showErr(err.name === "AbortError" ? "El servidor tardó demasiado. Mira en el historial si se guardó antes de volver a intentarlo." : _errTexto(err));
        if (btn) { btn.disabled = false; btn.textContent = originalTxt; }
        if (mb) { try { mb.hideProgress(); mb.enable(); } catch (_) {} }
      }
    }

    function confirmDel(rowId, label) {
      _rememberEditOrigin();
      _confirmar(`¿Borrar esta apuesta?\n\n${label}\n\nNo se puede deshacer.`, ok => { if (ok) deleteBet(rowId); });
    }

    let _borrando = false;
    async function deleteBet(rowId) {
      if (!_isAuthed()) { _avisar("Inicia sesión para usar esta función."); return; }
      if (_borrando) return;
      _borrando = true;
      _setRefreshing(true);
      _toast("Borrando…");
      try {
        const resp = await fetchConTimeout(`${API_URL}/api/bets/${rowId}`, { method: "DELETE", headers: apiHeaders() });
        const j = await safeJson(resp);
        if (!j.ok) throw new Error(j.error || "No se pudo borrar.");
        haptic("success");
        if (document.getElementById("mOverlay")) closeModal();
        _toast("Apuesta borrada");
        await recargar();
        _returnToEditOrigin();
      } catch (err) {
        _avisar(err.name === "AbortError" ? "El servidor tardó demasiado. Recarga para ver si se borró." : _errTexto(err));
      } finally { _borrando = false; _setRefreshing(false); }
    }

    // INV-MINI-54: el error se ve junto al campo (aria-invalid + foco); el pie repite el texto.
    function showErr(msg, campos) {
      document.querySelectorAll(".m-field-err").forEach(e => e.remove());
      document.querySelectorAll('[aria-invalid="true"]').forEach(e => e.removeAttribute("aria-invalid"));
      const el = document.getElementById("mErr");
      if (el) { el.textContent = msg; el.style.display = "block"; }
      // Un campo puede traer su propio mensaje ({id, msg}); sin él, solo el primero repite `msg`.
      [].concat(campos || []).forEach((c, i) => {
        const id = typeof c === "string" ? c : c.id, propio = typeof c === "string" ? "" : c.msg;
        const f = document.getElementById(id);
        if (!f) return;
        f.setAttribute("aria-invalid", "true");
        if (i && !propio) return;
        const m = document.createElement("div");
        m.className = "m-field-err"; m.id = id + "Err"; m.textContent = propio || msg;
        f.setAttribute("aria-describedby", m.id);
        f.insertAdjacentElement("afterend", m);
        if (!i) f.focus();
      });
    }
    document.addEventListener("input", e => {
      const f = e.target;
      if (!f || f.getAttribute?.("aria-invalid") !== "true") return;
      f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby");
      document.getElementById(f.id + "Err")?.remove();
    });

    cargarDatos();
