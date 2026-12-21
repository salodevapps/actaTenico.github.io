/* instalar-app.js — botón "Acta Técnico": crea el acceso directo (app) en el celular.
   - Android / Chrome / Edge: abre la ventana del sistema "Instalar".
   - iPhone / iPad (Safari): Apple no lo permite por código; se muestran los pasos.
   - Si ya se abrió como app instalada, el botón se oculta.
   El botón no sale en la imagen del acta (está dentro de .acciones-cabecera). */
(function () {
  "use strict";
  var btn = document.getElementById("btnInstalar");

  // Service worker: requisito de Chrome para instalar, y permite abrir el acta sin internet
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* sin SW: el acta funciona igual */ });
    });
  }
  if (!btn) return;

  var instalada = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (instalada) { btn.hidden = true; return; }

  var aviso = null;                                     // evento "beforeinstallprompt" guardado
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); aviso = e; });
  window.addEventListener("appinstalled", function () {
    aviso = null; btn.hidden = true;
    if (window.Swal) Swal.fire({ icon: "success", title: "¡Listo!", text: "Ya tienes el acceso directo en tu pantalla de inicio.", timer: 2200, showConfirmButton: false });
  });

  var esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function pasos(titulo, html) {
    if (!window.Swal) { alert(html.replace(/<[^>]*>/g, "")); return; }
    Swal.fire({ icon: "info", title: titulo, html: '<div style="text-align:left;line-height:1.8">' + html + "</div>",
                confirmButtonText: "Entendido", confirmButtonColor: "#ff7a00", returnFocus: false, scrollbarPadding: false, heightAuto: false });
  }

  btn.addEventListener("click", function () {
    if (aviso) {                                        // Android / Chrome: ventana del sistema
      aviso.prompt();
      aviso.userChoice.then(function () { aviso = null; });
      return;
    }
    if (esIOS) {
      pasos("Agregar a inicio (iPhone)",
        "1. Abre esta página en <b>Safari</b>.<br>" +
        "2. Toca el botón <b>Compartir</b> <i class=\"fa-solid fa-arrow-up-from-bracket\"></i> (abajo o arriba).<br>" +
        "3. Elige <b>\"Agregar a inicio\"</b>.<br>" +
        "4. Toca <b>Agregar</b>.");
      return;
    }
    pasos("Crear acceso directo",
      "1. Toca el menú del navegador <b>⋮</b> (arriba a la derecha).<br>" +
      "2. Elige <b>\"Instalar app\"</b> o <b>\"Agregar a pantalla de inicio\"</b>.<br>" +
      "3. Confirma con <b>Instalar</b> / <b>Agregar</b>.<br>" +
      "<small>Si no aparece la opción, ábrela en <b>Google Chrome</b>.</small>");
  });
})();
