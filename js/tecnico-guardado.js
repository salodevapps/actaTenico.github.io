/* tecnico-guardado.js — recuerda el último técnico (nombre + DNI) en este navegador.
   Se guarda en localStorage y se autocompleta al abrir el acta. */
(function () {
  "use strict";
  var CLAVE = "acta_ultimo_tecnico";
  var nombre = document.getElementById("txtNombreTecnico");   // el primero: campo "Técnico"
  var dni = document.getElementById("txtDniTecnico");
  if (!nombre || !dni) return;

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { return null; }
  }
  function guardar() {
    var n = nombre.value.trim(), d = dni.value.trim();
    if (!n) return;                                  // no se guarda si el nombre está vacío
    try { localStorage.setItem(CLAVE, JSON.stringify({ nombre: n, dni: d })); } catch (e) { /* modo privado */ }
  }

  // Autocompletar al abrir (solo si los campos están vacíos)
  var g = leer();
  if (g) {
    if (!nombre.value.trim()) nombre.value = g.nombre || "";
    if (!dni.value.trim()) dni.value = g.dni || "";
  }

  // Guardar cuando el técnico termina de escribir
  [nombre, dni].forEach(function (el) {
    el.addEventListener("change", guardar);
    el.addEventListener("blur", function () { setTimeout(guardar, 200); });  // espera a que se elija de la lista
  });
  window.addEventListener("pagehide", guardar);
  document.addEventListener("visibilitychange", function () { if (document.hidden) guardar(); });

  // Al elegir un técnico de la lista (cambia los valores por código, sin eventos)
  if (typeof window.selectedInputNombres === "function") {
    var original = window.selectedInputNombres;
    window.selectedInputNombres = function (li) { original(li); guardar(); };
  }

  // Y antes de Descargar / Copiar plantilla / Compartir
  ["btnFotoActa", "btnCopiarPortapapeles", "btnWhatsapp"].forEach(function (c) {
    var b = document.querySelector("." + c);
    if (b) b.addEventListener("click", guardar, true);
  });
})();
