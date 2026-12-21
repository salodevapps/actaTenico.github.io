/* acta-recuperar.js — guarda sola el acta en este navegador mientras se llena,
   y el botón "Recuperar" (encima del Nº de acta) vuelve a llenar la última acta
   si se cerró o se recargó la página.
   Se guarda en localStorage; el botón no sale en la imagen (data-html2canvas-ignore). */
(function () {
  "use strict";
  var CLAVE = "acta_borrador";
  var acta = document.getElementById("acta");
  var btn = document.getElementById("btnRecuperar");
  if (!acta || !btn) return;

  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { return null; } }
  // La acta de la sesión anterior: se toma al abrir, ANTES de que se guarde la nueva
  var previa = leer();

  /* ---------- qué campos se guardan ---------- */
  function campos() {
    return Array.prototype.filter.call(acta.querySelectorAll("input, textarea, select"), function (el) {
      var t = (el.type || "").toLowerCase();
      return t !== "button" && t !== "submit" && t !== "file" && t !== "hidden" && !el.closest("[data-html2canvas-ignore]");
    });
  }
  // Clave estable de cada campo: en la tabla 1.4 fila/columna; fuera de ella su posición
  function claves() {
    var lista = campos(), fuera = 0, mapa = [];
    lista.forEach(function (el) {
      var tr = el.closest("#eqBody > tr");
      if (tr) {
        var dentro = Array.prototype.indexOf.call(tr.querySelectorAll("input"), el);
        mapa.push({ el: el, k: "eq:" + tr.sectionRowIndex + ":" + dentro });
      } else {
        mapa.push({ el: el, k: "f:" + (fuera++) });
      }
    });
    return mapa;
  }
  function valor(el) { return (el.type === "radio" || el.type === "checkbox") ? el.checked : el.value; }
  function texto(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }

  /* ---------- guardar ---------- */
  var tGuardar = null;
  function guardar() {
    var datos = { t: Date.now(), sot: texto("sot"), cliente: texto("razon_social"),
                  filas: document.querySelectorAll("#eqBody > tr").length, campos: {} };
    claves().forEach(function (c) { datos.campos[c.k] = valor(c.el); });
    // solo se guarda un acta "de verdad": con SOT, cliente o cod. cliente escrito
    if (!datos.sot && !datos.cliente && !texto("txtCodCliente")) return;
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* modo privado o sin espacio */ }
  }
  function programar() { clearTimeout(tGuardar); tGuardar = setTimeout(guardar, 400); }

  ["input", "change", "focusout", "click"].forEach(function (ev) {
    acta.addEventListener(ev, function (e) { if (!e.target.closest || !e.target.closest(".acciones-cabecera")) programar(); }, true);
  });
  window.addEventListener("pagehide", guardar);
  document.addEventListener("visibilitychange", function () { if (document.hidden) guardar(); });
  var eqBody = document.getElementById("eqBody");
  if (eqBody && window.MutationObserver) new MutationObserver(programar).observe(eqBody, { childList: true });

  /* ---------- recuperar ---------- */
  function restaurar(d) {
    // 1) misma cantidad de filas en la tabla 1.4
    if (window.EquiposTabla && EquiposTabla.agregarFila) {
      while (document.querySelectorAll("#eqBody > tr").length < (d.filas || 0)) EquiposTabla.agregarFila(false);
    }
    // 2) valores
    claves().forEach(function (c) {
      if (!(c.k in d.campos)) return;
      var v = d.campos[c.k], el = c.el;
      if (el.type === "radio" || el.type === "checkbox") {
        el.checked = !!v;
        el.dataset.was = v ? "1" : "0";          // tabla 1.4: tocar de nuevo desmarca
        el.dataset.wasChecked = v ? "true" : "false";   // resto del acta
      } else {
        el.value = v;
        el.classList.remove("campo-err", "eq-err");
      }
    });
    // 3) reglas de la tabla (TELEFONO / CONTROL = cantidad) y ancho de columnas
    if (window.EquiposTabla && EquiposTabla.refrescar) EquiposTabla.refrescar();
    guardar();
  }

  function fecha(t) {
    var d = new Date(t), dos = function (n) { return (n < 10 ? "0" : "") + n; };
    return dos(d.getDate()) + "/" + dos(d.getMonth() + 1) + " " + dos(d.getHours()) + ":" + dos(d.getMinutes());
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function actualizarBoton() {
    btn.disabled = !previa;
    btn.title = previa ? "Recuperar la última acta (" + fecha(previa.t) + ")" : "No hay un acta guardada en este navegador";
  }
  actualizarBoton();

  btn.addEventListener("click", function () {
    if (!previa) return;
    var html = '<div style="line-height:1.7">Se reemplazará lo que hay ahora en pantalla.<br>' +
      (previa.sot ? '<b>SOT:</b> ' + esc(previa.sot) + '<br>' : '') +
      (previa.cliente ? '<b>Cliente:</b> ' + esc(previa.cliente) + '<br>' : '') +
      '<b>Guardada:</b> ' + fecha(previa.t) + '</div>';
    if (!window.Swal) { if (confirm("¿Recuperar la última acta?")) restaurar(previa); return; }
    Swal.fire({ icon: "question", title: "¿Recuperar la última acta?", html: html,
                showCancelButton: true, confirmButtonText: "Recuperar", cancelButtonText: "Cancelar",
                confirmButtonColor: "#ff7a00", returnFocus: false, scrollbarPadding: false, heightAuto: false })
      .then(function (r) {
        if (!r.isConfirmed) return;
        restaurar(previa);
        Swal.fire({ icon: "success", title: "Acta recuperada", showConfirmButton: false, timer: 1300 });
      });
  });

  /* ---------- borrar: deja el formulario limpio para otra acta ---------- */
  // Recarga la página: todo vuelve a su estado inicial (fecha, horas, 10 filas...).
  // Técnico, DNI y contratista se mantienen, y lo borrado se puede traer con "Recuperar".
  var btnBorrar = document.getElementById("btnBorrar");
  function limpiar() {
    clearTimeout(tGuardar);
    guardar();                                        // lo actual queda disponible en "Recuperar"
    try { history.scrollRestoration = "manual"; } catch (e) {}
    window.scrollTo(0, 0);
    location.replace(location.href.split("#")[0]);   // navegación nueva: el navegador no vuelve a rellenar los campos
  }
  if (btnBorrar) btnBorrar.addEventListener("click", function () {
    var html = '<div style="line-height:1.7">Se limpiará el formulario para llenar otra acta.<br>' +
      'El técnico, DNI y contratista se mantienen.<br>' +
      '<small>Si te equivocas, puedes traerla de vuelta con <b>Recuperar</b>.</small></div>';
    if (!window.Swal) { if (confirm("¿Borrar el acta para llenar otra?")) limpiar(); return; }
    Swal.fire({ icon: "warning", title: "¿Borrar el acta?", html: html,
                showCancelButton: true, confirmButtonText: "Borrar", cancelButtonText: "Cancelar",
                confirmButtonColor: "#c0392b", returnFocus: false, scrollbarPadding: false, heightAuto: false })
      .then(function (r) { if (r.isConfirmed) limpiar(); });
  });
})();
