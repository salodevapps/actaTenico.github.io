/* =====================================================================
   scanner.js — Escáner de códigos de barras con la cámara del celular
   ---------------------------------------------------------------------
   Motor de lectura:
     1) BarcodeDetector (nativo del navegador; en Android usa el motor
        de Google). Es el más rápido y preciso donde está disponible.
     2) ZXing (@zxing/library) como respaldo para iPhone, Firefox, etc.
        Se descarga solo cuando hace falta.
   Solo se analiza lo que queda DENTRO del recuadro amarillo.

   Uso:
     EscanerSerie.abrir({
       alLeer:  (texto) => { ... },     // se llama al leer un código
       alError: (mensaje) => { ... }    // opcional: errores de cámara
     });

   Requisitos: la página debe abrirse con HTTPS (o localhost).
   ===================================================================== */
(function () {
  "use strict";

  /* ============================ CONFIGURACIÓN ============================ */
  const CONFIG = {
    color: "#f2a63b",                 // color del recuadro y los controles
    ventana: {                        // recuadro de lectura
      anchoPct: 92,                   // % del ancho de la pantalla
      anchoMax: 560,                  // px máximo (en pantallas grandes)
      alto: 58,                       // px de alto (60% del original de 96)
      topPct: 42                      // posición vertical (% de la pantalla)
    },
    sonido: {                         // pitido al leer un código
      activo: true,
      frecuencia: 2600,               // Hz (agudo, como un escáner de supermercado)
      duracionMs: 180,
      volumen: 1                      // 0 a 1 (el máximo; también depende del volumen del celular)
    },
    intervaloMs: 120,                 // cada cuánto se analiza el recuadro
    confirmaciones: 2,                // lecturas iguales seguidas para aceptar
    anchoRecorteMax: 1000,            // px máximos del recorte analizado
    zoomDigitalMax: 4,                // si la cámara no tiene zoom propio
    formatos: [                       // tipos de código aceptados
      "code_128", "code_39", "code_93", "codabar", "ean_13", "ean_8",
      "itf", "upc_a", "upc_e", "qr_code", "data_matrix", "pdf417"
    ],
    zxingUrls: [                      // librería de respaldo (versión fija)
      "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js",
      "https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js"
    ],
    textos: {
      luz: "Luz", imagen: "Escanear imagen", ayuda: "Ayuda",
      indicacion: "Coloca el código dentro del recuadro",
      cargando: "Cargando escáner…",
      sinCodigoImagen: "No se encontró ningún código en la imagen",
      errorImagen: "No se pudo leer la imagen",
      sinLinterna: "La linterna no está disponible en este dispositivo",
      sinHttps: "La cámara solo funciona si la página se abre con HTTPS (o en localhost).",
      errMotor: "No se pudo cargar el lector de códigos. Revisa tu conexión.",
      permiso: "No diste permiso para usar la cámara. Actívalo en los ajustes del navegador (icono del candado) y vuelve a intentarlo.",
      sinCamara: "No se encontró una cámara en este dispositivo.",
      ocupada: "La cámara está siendo usada por otra aplicación.",
      errCamara: "No se pudo abrir la cámara.",
      ayuda: [
        "Acerca la cámara hasta que el código quede dentro del recuadro.",
        "Solo se lee lo que está dentro del recuadro amarillo.",
        "Con poca luz, enciende la linterna. Si el código es pequeño, usa el zoom.",
        "También puedes escanear una foto de la galería."
      ]
    }
  };

  const ZX_FORMATOS = {
    code_128: "CODE_128", code_39: "CODE_39", code_93: "CODE_93", codabar: "CODABAR",
    ean_13: "EAN_13", ean_8: "EAN_8", itf: "ITF", upc_a: "UPC_A", upc_e: "UPC_E",
    qr_code: "QR_CODE", data_matrix: "DATA_MATRIX", pdf417: "PDF_417"
  };

  /* ================================ ESTADO =============================== */
  const T = CONFIG.textos;
  let ui, video, win, slider, archivo, avisoEl, ayudaEl, btnLuz;
  let stream = null, track = null, caps = {}, timer = null, opciones = null;
  let activo = false, leyendo = false, pusheado = false, linterna = false;
  let motor = null, detector = null, zxReader = null, motorListo = null;
  let zoomDigital = 1, ultimo = null, cuenta = 0, vacios = 0, avisoT = null;
  const lienzo = document.createElement("canvas");
  const ctx = lienzo.getContext("2d", { willReadFrequently: true });

  /* ============================== INTERFAZ =============================== */
  const ICONOS = {
    luz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 21h6v-1H9v1zm3-19a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2z"/></svg>',
    imagen: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>',
    ayuda: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 16h-2v-2h2v2zm2.1-7.7-.9.9c-.7.7-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.5-2.1 1.2-2.8l1.2-1.3c.4-.3.6-.8.6-1.4 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.2 1.8-4 4-4s4 1.8 4 4c0 .9-.4 1.7-.9 2.3z"/></svg>',
    menos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6"/></svg>',
    mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6"/></svg>'
  };

  function inyectarCSS() {
    if (document.getElementById("escaner-css")) return;
    const w = CONFIG.ventana;
    const s = document.createElement("style");
    s.id = "escaner-css";
    s.textContent = `
#esc{--esc:${CONFIG.color};position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden;animation:escIn .22s ease-out}
#esc.sale{animation:escOut .18s ease-in forwards}
#esc video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:center}
#esc button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.esc-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-around;padding:calc(10px + env(safe-area-inset-top,0px)) 52px 16px;background:linear-gradient(rgba(0,0,0,.6),transparent)}
.esc-top button{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px;padding:6px 4px;border:0;background:none;font-size:13px}
.esc-top svg{width:26px;height:26px}
.esc-top button.on{color:var(--esc)}
.esc-top button:disabled{opacity:.45}
.esc-dot{position:absolute;top:2px;right:12px;width:9px;height:9px;border-radius:50%;background:var(--esc)}
.esc-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:8px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.35);font-size:26px;line-height:1}
.esc-win{position:absolute;left:50%;top:${w.topPct}%;width:min(${w.anchoPct}vw,${w.anchoMax}px);height:${w.alto}px;transform:translate(-50%,-50%);background:rgba(255,255,255,.16);box-shadow:0 0 0 100vmax rgba(0,0,0,.58);transition:background .2s}
.esc-win i{position:absolute;width:24px;height:24px;border:0 solid var(--esc);transition:border-color .2s}
.esc-win .tl{top:-3px;left:-3px;border-top-width:4px;border-left-width:4px}
.esc-win .tr{top:-3px;right:-3px;border-top-width:4px;border-right-width:4px}
.esc-win .bl{bottom:-3px;left:-3px;border-bottom-width:4px;border-left-width:4px}
.esc-win .br{bottom:-3px;right:-3px;border-bottom-width:4px;border-right-width:4px}
.esc-win b{position:absolute;left:8px;right:8px;top:10%;height:2px;background:var(--esc);box-shadow:0 0 10px var(--esc);animation:escBarre 1.7s ease-in-out infinite alternate}
.esc-win.ok{background:rgba(60,200,100,.38)}
.esc-win.ok i{border-color:#3ddc84}
.esc-win.ok b{animation:none;opacity:0}
.esc-hint{position:absolute;left:0;right:0;top:calc(${w.topPct}% + ${Math.round(w.alto / 2) + 18}px);margin:0;text-align:center;text-shadow:0 1px 4px #000;padding:0 16px}
.esc-zoom{position:absolute;left:16px;right:16px;bottom:calc(22px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:14px}
.esc-zoom svg{width:26px;height:26px;flex:none}
.esc-zoom input{flex:1;min-width:0;accent-color:var(--esc);height:28px}
.esc-aviso{position:absolute;left:16px;right:16px;bottom:calc(76px + env(safe-area-inset-bottom,0px));padding:10px 14px;border-radius:10px;background:rgba(20,20,20,.9);text-align:center;animation:escIn .2s ease-out}
.esc-ayuda{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.7);animation:escIn .2s ease-out}
.esc-ayuda div{width:min(92vw,400px);padding:18px;border-radius:14px;background:#1d1d1d;border:1px solid var(--esc)}
.esc-ayuda ul{margin:0 0 14px;padding-left:20px;line-height:1.6}
.esc-ayuda button{width:100%;padding:11px;border:0;border-radius:9px;background:var(--esc);color:#111;font-weight:700}
#esc [hidden]{display:none}
@keyframes escIn{from{opacity:0}to{opacity:1}}
@keyframes escOut{to{opacity:0}}
@keyframes escBarre{from{top:10%}to{top:88%}}
@media (prefers-reduced-motion:reduce){#esc,.esc-win b{animation:none}}`;
    document.head.appendChild(s);
  }

  function construirUI() {
    inyectarCSS();
    const viejo = document.getElementById("esc");
    if (viejo) viejo.remove();
    ui = document.createElement("div");
    ui.id = "esc";
    ui.setAttribute("role", "dialog");
    ui.setAttribute("aria-modal", "true");
    ui.setAttribute("aria-label", "Escáner de código de barras");
    ui.innerHTML = `
      <video playsinline muted autoplay></video>
      <div class="esc-top">
        <button type="button" data-a="luz">${ICONOS.luz}<span>${T.luz}</span></button>
        <button type="button" data-a="imagen">${ICONOS.imagen}<span>${T.imagen}</span></button>
        <button type="button" data-a="ayuda">${ICONOS.ayuda}<span>${T.ayuda}</span><i class="esc-dot"></i></button>
      </div>
      <button type="button" class="esc-x" aria-label="Cerrar">&times;</button>
      <div class="esc-win"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><b></b></div>
      <p class="esc-hint">${T.indicacion}</p>
      <div class="esc-zoom">${ICONOS.menos}<input type="range" min="1" max="4" step="0.1" value="1" aria-label="Zoom">${ICONOS.mas}</div>
      <div class="esc-aviso" hidden></div>
      <div class="esc-ayuda" hidden><div><ul>${T.ayuda.map((t) => "<li>" + t + "</li>").join("")}</ul><button type="button">Entendido</button></div></div>
      <input type="file" accept="image/*" hidden>`;
    document.body.appendChild(ui);

    video = ui.querySelector("video");
    win = ui.querySelector(".esc-win");
    slider = ui.querySelector(".esc-zoom input");
    archivo = ui.querySelector('input[type="file"]');
    avisoEl = ui.querySelector(".esc-aviso");
    ayudaEl = ui.querySelector(".esc-ayuda");
    btnLuz = ui.querySelector('[data-a="luz"]');
    video.muted = true;

    btnLuz.onclick = alternarLuz;
    ui.querySelector('[data-a="imagen"]').onclick = () => archivo.click();
    ui.querySelector('[data-a="ayuda"]').onclick = (e) => {
      ayudaEl.hidden = false;
      const dot = e.currentTarget.querySelector(".esc-dot");
      if (dot) dot.remove();
    };
    ayudaEl.querySelector("button").onclick = () => { ayudaEl.hidden = true; };
    ui.querySelector(".esc-x").onclick = () => cerrar();
    archivo.onchange = leerImagen;
    slider.oninput = () => aplicarZoom(parseFloat(slider.value));
  }

  function aviso(texto, ms) {
    if (!avisoEl) return;
    avisoEl.textContent = texto;
    avisoEl.hidden = false;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => { if (avisoEl) avisoEl.hidden = true; }, ms || 2800);
  }

  /* ============================ MOTOR DE LECTURA ========================= */
  function cargarScript(url) {
    return new Promise((ok, mal) => {
      const s = document.createElement("script");
      s.src = url;
      s.onload = ok;
      s.onerror = () => mal(new Error("script"));
      document.head.appendChild(s);
    });
  }

  async function cargarZXing() {
    if (window.ZXing) return;
    for (const url of CONFIG.zxingUrls) {
      try { await cargarScript(url); if (window.ZXing) return; } catch (e) { /* prueba la siguiente */ }
    }
    throw new Error(T.errMotor);
  }

  async function prepararMotor() {
    if (motor) return;
    if ("BarcodeDetector" in window) {
      try {
        const soportados = await BarcodeDetector.getSupportedFormats();
        const formatos = CONFIG.formatos.filter((f) => soportados.includes(f));
        if (formatos.length) {
          detector = new BarcodeDetector({ formats: formatos });
          motor = "nativo";
          return;
        }
      } catch (e) { /* usa ZXing */ }
    }
    aviso(T.cargando, 6000);
    await cargarZXing();
    const hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS,
      CONFIG.formatos.map((f) => ZXing.BarcodeFormat[ZX_FORMATOS[f]]).filter((x) => x !== undefined));
    hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
    zxReader = new ZXing.MultiFormatReader();
    zxReader.setHints(hints);
    motor = "zxing";
    if (avisoEl) avisoEl.hidden = true;
  }

  async function decodificar(canvas) {
    if (motor === "nativo") {
      const r = await detector.detect(canvas);
      return r.length ? r[0].rawValue : null;
    }
    try {
      const lum = new ZXing.HTMLCanvasElementLuminanceSource(canvas);
      const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lum));
      return zxReader.decodeWithState(bmp).getText();
    } catch (e) { return null; }
  }

  /* Recorta del video SOLO lo que está dentro del recuadro amarillo */
  function recortar() {
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw || !vh) return null;
    const W = video.clientWidth, H = video.clientHeight;
    const s = Math.max(W / vw, H / vh);                  // object-fit: cover
    const ox = (W - vw * s) / 2, oy = (H - vh * s) / 2;
    const z = zoomDigital, cx = W / 2, cy = H / 2;
    const r = win.getBoundingClientRect();
    const x0 = cx + (r.left - cx) / z, y0 = cy + (r.top - cy) / z;
    const x1 = cx + (r.right - cx) / z, y1 = cy + (r.bottom - cy) / z;
    let sx = (x0 - ox) / s, sy = (y0 - oy) / s;
    let sw = (x1 - x0) / s, sh = (y1 - y0) / s;
    sx = Math.max(0, Math.min(sx, vw - 1)); sy = Math.max(0, Math.min(sy, vh - 1));
    sw = Math.min(sw, vw - sx); sh = Math.min(sh, vh - sy);
    if (sw < 8 || sh < 8) return null;
    const k = Math.min(1, CONFIG.anchoRecorteMax / sw);
    lienzo.width = Math.round(sw * k);
    lienzo.height = Math.round(sh * k);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, lienzo.width, lienzo.height);
    return lienzo;
  }

  async function ciclo() {
    if (!activo || leyendo) return;
    try {
      const c = recortar();
      const texto = c ? await decodificar(c) : null;
      if (texto && texto.trim()) {
        vacios = 0;
        if (texto === ultimo) cuenta++; else { ultimo = texto; cuenta = 1; }
        if (cuenta >= CONFIG.confirmaciones) { acierto(texto); return; }
      } else if (++vacios > 4) { ultimo = null; cuenta = 0; }
    } catch (e) { /* sigue intentando */ }
    if (activo) timer = setTimeout(ciclo, CONFIG.intervaloMs);
  }

  /* ================================ ACCIONES ============================= */
  // El audio se "desbloquea" al abrir el escáner (toque del técnico) para que suene aunque la lectura sea después
  let audioCtx = null;
  function prepararAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx || audioCtx.state === "closed") audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) { /* sin audio */ }
  }
  function beep() {
    const S = CONFIG.sonido;
    if (!S || !S.activo) return;
    try {
      prepararAudio();
      const a = audioCtx, t = a.currentTime, d = S.duracionMs / 1000;
      const o = a.createOscillator(), g = a.createGain();
      o.type = "square";                         // onda cuadrada: suena fuerte y seco, como un lector de código de barras
      o.frequency.value = S.frecuencia;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.01, S.volumen), t + 0.005);
      g.gain.setValueAtTime(Math.max(0.01, S.volumen), t + d - 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + d + 0.02);
    } catch (e) { /* sin sonido */ }
  }

  function acierto(texto) {
    if (leyendo) return;
    leyendo = true;
    clearTimeout(timer);
    if (navigator.vibrate) navigator.vibrate(80);
    beep();
    win.classList.add("ok");
    const cb = opciones && opciones.alLeer;
    const limpio = String(texto).replace(/[\u0000-\u001f]/g, "").trim();
    setTimeout(() => { cerrar(); if (cb) cb(limpio); }, 380);
  }

  async function leerImagen() {
    const f = archivo.files && archivo.files[0];
    archivo.value = "";
    if (!f) return;
    try {
      await motorListo;
      if (!motor) throw new Error("sin motor");
      const bmp = await createImageBitmap(f);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      const t = await decodificar(c);
      if (t) acierto(t); else aviso(T.sinCodigoImagen);
    } catch (e) { aviso(T.errorImagen); }
  }

  function alternarLuz() {
    if (!track || !caps || !caps.torch) { aviso(T.sinLinterna); return; }
    linterna = !linterna;
    track.applyConstraints({ advanced: [{ torch: linterna }] })
      .then(() => btnLuz.classList.toggle("on", linterna))
      .catch(() => { linterna = false; aviso(T.sinLinterna); });
  }

  function configurarZoom() {
    if (caps && caps.zoom) {                       // zoom real de la cámara
      slider.min = caps.zoom.min; slider.max = caps.zoom.max;
      slider.step = caps.zoom.step || 0.1;
      slider.value = (track.getSettings && track.getSettings().zoom) || caps.zoom.min;
    } else {                                       // zoom digital de respaldo
      slider.min = 1; slider.max = CONFIG.zoomDigitalMax; slider.step = 0.1; slider.value = 1;
    }
  }

  function aplicarZoom(v) {
    if (caps && caps.zoom) {
      track.applyConstraints({ advanced: [{ zoom: v }] }).catch(() => {});
    } else {
      zoomDigital = v;
      video.style.transform = "scale(" + v + ")";
    }
  }

  function mensajeCamara(e) {
    const n = e && e.name;
    if (n === "NotAllowedError" || n === "SecurityError") return T.permiso;
    if (n === "NotFoundError" || n === "OverconstrainedError") return T.sinCamara;
    if (n === "NotReadableError" || n === "AbortError") return T.ocupada;
    return T.errCamara;
  }

  function error(msg) {
    if (opciones && opciones.alError) opciones.alError(msg); else alert(msg);
  }

  /* ============================== ABRIR / CERRAR ========================= */
  async function abrir(opts) {
    if (activo) return;
    opciones = opts || {};
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      error(T.sinHttps);
      return;
    }
    prepararAudio();
    activo = true; leyendo = false; ultimo = null; cuenta = 0; vacios = 0;
    linterna = false; zoomDigital = 1;
    construirUI();
    document.body.style.overflow = "hidden";
    history.pushState({ escaner: 1 }, "");          // el botón «atrás» del celular cierra el escáner
    pusheado = true;
    motorListo = prepararMotor().catch((e) => { aviso(e.message || T.errMotor, 7000); });

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
    } catch (e) {
      cerrar();
      error(mensajeCamara(e));
      return;
    }
    if (!activo) { stream.getTracks().forEach((t) => t.stop()); stream = null; return; }

    track = stream.getVideoTracks()[0];
    caps = track.getCapabilities ? track.getCapabilities() : {};
    video.srcObject = stream;
    try { await video.play(); } catch (e) { /* algunos navegadores lo inician solos */ }
    configurarZoom();
    if (caps && caps.focusMode && caps.focusMode.includes("continuous")) {
      track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
    }
    await motorListo;
    if (activo && motor) ciclo();
  }

  function cerrar(desdeAtras) {
    if (!activo) return;
    activo = false;
    clearTimeout(timer);
    clearTimeout(avisoT);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; track = null; caps = {};
    document.body.style.overflow = "";
    const el = ui;
    if (el) { el.classList.add("sale"); setTimeout(() => el.remove(), 180); }
    if (pusheado && !desdeAtras) { pusheado = false; history.back(); }
    pusheado = false;
  }

  window.addEventListener("popstate", () => { if (activo) cerrar(true); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && activo) cerrar(); });

  window.EscanerSerie = { abrir, cerrar, config: CONFIG };
})();
