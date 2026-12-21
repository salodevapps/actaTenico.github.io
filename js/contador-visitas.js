/* contador-visitas.js — cuenta las visitas de la página con Abacus (servicio gratuito, sin cuenta).
   GitHub Pages no puede escribir archivos, por eso el número se guarda en Abacus:
     /hit/...  suma 1 y devuelve el total      /get/...  solo lee el total
   Las pruebas en localhost NO se cuentan (solo cuenta en el sitio publicado).
   Se cuenta UNA vez por pestaña: recargar o usar "Borrar" no suma otra visita.
   Nota: Abacus borra un contador que no se usa en 6 meses. */
(function () {
  "use strict";
  var URL_BASE = "https://abacus.jasoncameron.dev";
  var CONTADOR = "acta-08488b8a71b6/visitas";       // nombre único y aleatorio del contador
  var MARCA = "acta_visita_contada";            // sessionStorage: ya se contó en esta pestaña

  var caja = document.getElementById("contadorVisitas");
  var numero = document.getElementById("numVisitas");
  if (!caja || !numero || !window.fetch) return;
  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);   // en pruebas solo se lee

  var yaContada = false;
  try { yaContada = sessionStorage.getItem(MARCA) === "1"; } catch (e) { /* modo privado */ }

  fetch(URL_BASE + (yaContada || local ? "/get/" : "/hit/") + CONTADOR, { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || typeof d.value !== "number") return;
      if (!yaContada) { try { sessionStorage.setItem(MARCA, "1"); } catch (e) { /* modo privado */ } }
      numero.textContent = d.value.toLocaleString("es-PE");
      caja.hidden = false;
    })
    .catch(function () { /* sin internet o servicio caído: el contador no se muestra */ });
})();
