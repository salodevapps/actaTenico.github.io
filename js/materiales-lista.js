/* materiales-lista.js — lista filtrable para los campos "Nombre Mat." (1.5 COD. AUTORIZACIÓN) */
(function () {
  "use strict";
  var MATERIALES = ["ONT", "EMTA 3.0", "EMTA 3.1", "IPTV", "DECO HD", "DECO BÁSICO", "IPTV SOUND BOX",
                    "DROP 150", "DROP 220", "DROP 300", "SWITCH", "REPETIDOR MESH", "REPETIDOR PLUME"];
  var menu, actual = null, items = [], activo = -1;
  function norm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  function pintar() {
    var q = norm(actual.value.trim());
    items = MATERIALES.filter(function (o) { return norm(o).indexOf(q) !== -1; });
    menu.innerHTML = "";
    if (!items.length) {
      var v = document.createElement("li"); v.className = "eq-vacio";
      v.textContent = "Sin coincidencias: se guardará lo que escribas"; menu.appendChild(v);
    }
    items.forEach(function (o) {
      var li = document.createElement("li"), p = q ? norm(o).indexOf(q) : -1;
      if (p >= 0) {
        li.appendChild(document.createTextNode(o.slice(0, p)));
        var m = document.createElement("mark"); m.textContent = o.slice(p, p + q.length); li.appendChild(m);
        li.appendChild(document.createTextNode(o.slice(p + q.length)));
      } else li.textContent = o;
      li.addEventListener("mousedown", function (e) { e.preventDefault(); elegir(o); });
      menu.appendChild(li);
    });
    activo = items.length ? 0 : -1; marcar(); posicionar();
  }
  function marcar() {
    Array.prototype.forEach.call(menu.querySelectorAll("li:not(.eq-vacio)"), function (li, i) {
      li.classList.toggle("eq-activo", i === activo);
      if (i === activo) {
        if (li.offsetTop < menu.scrollTop) menu.scrollTop = li.offsetTop;
        else if (li.offsetTop + li.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = li.offsetTop + li.offsetHeight - menu.clientHeight;
      }
    });
  }
  function posicionar() {
    if (!actual || menu.hidden) return;
    var r = actual.getBoundingClientRect(), vv = window.visualViewport;
    var top = vv ? vv.offsetTop : 0, alto = vv ? vv.height : window.innerHeight;
    var abajo = top + alto - r.bottom - 8, arriba = r.top - top - 8, w = Math.max(r.width, 190);
    menu.style.width = w + "px";
    menu.style.left = Math.max(4, Math.min(r.left, window.innerWidth - w - 4)) + "px";
    var up = abajo < 170 && arriba > abajo;
    menu.style.maxHeight = Math.max(110, Math.min(260, up ? arriba : abajo)) + "px";
    menu.style.top = up ? Math.max(top + 4, r.top - menu.offsetHeight - 2) + "px" : (r.bottom + 2) + "px";
  }
  function abrir(i) { actual = i; menu.hidden = false; pintar(); }
  function cerrar() { menu.hidden = true; actual = null; }
  function elegir(v) { var i = actual; i.value = v; cerrar(); i.dispatchEvent(new Event("input", { bubbles: true })); var sig = i.nextElementSibling; if (sig) sig.focus(); }

  function iniciar() {
    menu = document.getElementById("matMenu");
    var campos = document.querySelectorAll("input[data-mat]");
    if (!menu || !campos.length) return;
    Array.prototype.forEach.call(campos, function (c) {
      c.addEventListener("focus", function () { abrir(c); });
      c.addEventListener("click", function () { abrir(c); });
      c.addEventListener("input", function () { abrir(c); });
      c.addEventListener("blur", function () { if (actual === c) cerrar(); });
      c.addEventListener("keydown", function (e) {
        if (menu.hidden) return;
        if (e.key === "ArrowDown") { e.preventDefault(); if (items.length) activo = (activo + 1) % items.length; marcar(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); if (items.length) activo = (activo - 1 + items.length) % items.length; marcar(); }
        else if (e.key === "Escape") cerrar();
        else if (e.key === "Enter" && activo >= 0) { e.preventDefault(); elegir(items[activo]); }
      });
    });
    window.addEventListener("resize", posicionar);
    window.addEventListener("scroll", posicionar, true);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", posicionar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

/* Botón "Otras opciones": despliega Descargar y Copiar Plantilla */
(function () {
  var btn = document.getElementById("btnOtrasOpciones"), panel = document.getElementById("panelOtras");
  if (!btn || !panel) return;
  function alternar(abrir) {
    var ab = typeof abrir === "boolean" ? abrir : !panel.classList.contains("abierto");
    panel.classList.toggle("abierto", ab);
    btn.setAttribute("aria-expanded", ab);
  }
  btn.addEventListener("click", function () { alternar(); });
  // al elegir una opción, el panel se vuelve a cerrar
  panel.addEventListener("click", function (e) { if (e.target.closest("button")) setTimeout(function () { alternar(false); }, 300); });
})();
