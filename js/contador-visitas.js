/* contador-visitas.js — cuenta las visitas de la página con Abacus (servicio gratuito, sin cuenta).
   GitHub Pages no puede escribir archivos, por eso el número se guarda en Abacus:
     /hit/...  suma 1 y devuelve el total      /get/...  solo lee el total
   Suma 1: cada vez que se abre o se ACTUALIZA la página (también "Borrar", que recarga)
           y cada vez que se COMPARTE el acta (window.sumarVisita, desde compartir-whatsapp.js).
   Las pruebas en localhost NO se cuentan (solo cuenta en el sitio publicado).
   Nota: Abacus borra un contador que no se usa en 6 meses. */
(function () {
  "use strict";
  var URL_BASE = "https://abacus.jasoncameron.dev";
  var CONTADOR = "acta-08488b8a71b6/visitas";       // nombre único y aleatorio del contador

  var caja = document.getElementById("contadorVisitas");
  var numero = document.getElementById("numVisitas");
  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);   // en pruebas solo se lee

  function pedir(sumar) {
    if (!window.fetch) return;
    fetch(URL_BASE + (sumar && !local ? "/hit/" : "/get/") + CONTADOR, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.value !== "number" || !caja || !numero) return;
        numero.textContent = d.value.toLocaleString("es-PE");
        caja.hidden = false;
      })
      .catch(function () { /* sin internet o servicio caído: el contador no se muestra */ });
  }

  window.sumarVisita = function () { pedir(true); };
  pedir(true);                                        // abrir / actualizar la página
})();
