/* =====================================================================
   tabla-equipos.js — Tabla 1.4 EQUIPOS INSTALADOS (I) / RETIRADOS (R)
   ---------------------------------------------------------------------
   Requiere (en este orden): equipos-catalogo.js, scanner.js (opcional),
   SweetAlert2 (ya está en el acta). Se carga DESPUÉS de index.js.

   Lo que ofrece a index.js:
     EquiposTabla.validar()              -> true / false (muestra la alerta)
     EquiposTabla.paraPlantilla()        -> { instalados: [...], retirados: [...] }
     EquiposTabla.modoCaptura(true|false)-> deja la tabla lista para la imagen
     EquiposTabla.series                 -> arreglo con CADA serie escaneada
     EquiposTabla.obtenerEquipos()       -> filas completas (para la base de datos)
   ===================================================================== */
(function () {
  "use strict";

  var CAT = window.EQUIPOS_CATALOGO || { descripciones: [], cantidad: [], cantidades: [], equipos: {} };
  var FILAS_INICIALES = 10;          // filas del acta impresa
  var PERMITIR_TEXTO_LIBRE = true;   // false = solo se aceptan opciones de las listas
  var COLOR_BOTON = "#ff7a00";

  var acta, tabla, tbody, menu;
  var contador = 0;                  // numerador de filas (da los ids instalado1, instalado2...)
  var actual = null, items = [], activo = -1, filaActiva = null;
  var series = [];                   // series escaneadas (luego se guardan en la base de datos)

  /* ============================ utilidades ============================ */
  function norm(t) {
    return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function clave(obj, texto) {
    var t = norm(String(texto).trim());
    return Object.keys(obj).filter(function (k) { return norm(k) === t; })[0];
  }
  function esCantidad(desc) {
    var d = norm(String(desc).trim());
    return CAT.cantidad.some(function (x) { return norm(x) === d; });
  }
  function campo(tr, nombre) { return tr.querySelector('[data-lista="' + nombre + '"]'); }
  function serie(tr) { return tr.querySelector('[data-campo="serie"]'); }
  function mac(tr) { return tr.querySelector('[data-campo="mac"]'); }
  function radio(tr, ir) { return tr.querySelector('[data-ir="' + ir + '"]'); }
  function esTexto(el) { return el && el.matches && el.matches("input[type=text]"); }
  function esLista(el) {
    if (!el || !el.matches) return false;
    if (el.matches("input[data-lista]")) return true;
    return el.matches('input[data-campo="serie"]') && el.dataset.modo === "cantidad";
  }
  function aviso(icono, titulo, texto) {
    if (window.Swal) {
      Swal.fire({ icon: icono, title: titulo, text: texto || "", confirmButtonColor: COLOR_BOTON, confirmButtonText: "Entendido" });
    } else { alert(titulo + (texto ? "\n" + texto : "")); }
  }
  function mayusculas(input) {
    var v = input.value, u = v.toUpperCase();
    if (v !== u) {
      var p = input.selectionStart;
      input.value = u;
      try { input.setSelectionRange(p, p); } catch (e) { /* algunos tipos no lo permiten */ }
    }
  }

  /* ============================== filas =============================== */
  var SVG_LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  var SVG_BASURA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';

  function htmlFila(n) {
    function ir(letra, id) {
      return '<td><div class="contenedor_radio"><input type="radio" id="' + id + n + '" name="instalado' + n + '" data-ir="' + letra + '">' +
             '<label for="' + id + n + '"><div class="radioVacio"></div></label></div></td>';
    }
    function txt(id, extra) {
      return '<input type="text" id="' + id + n + '" ' + extra + ' autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="next">';
    }
    return '<tr data-id="' + n + '">' +
      ir("I", "instalado") + ir("R", "retirado") +
      '<td>' + txt("txtDescEquipo", 'data-lista="descripcion" aria-label="Descripción"') + '</td>' +
      '<td>' + txt("txtMarcaEquipo", 'data-lista="marca" aria-label="Marca"') + '</td>' +
      '<td>' + txt("txtModeloEquipo", 'data-lista="modelo" aria-label="Modelo"') + '</td>' +
      '<td>' + txt("txtSnEquipoInstalado", 'data-campo="serie" data-modo="serie" aria-label="Número de serie"') +
        '<button type="button" class="eq-lupa eq-noimg" aria-label="Escanear serie con la cámara" title="Escanear serie">' + SVG_LUPA + '</button></td>' +
      '<td>' + txt("txtMacEquipo", 'data-campo="mac" aria-label="MAC o PON"') +
        '<button type="button" class="eq-del eq-noimg" aria-label="Eliminar fila" title="Eliminar fila">' + SVG_BASURA + '</button></td>' +
      '</tr>';
  }

  function agregarFila(enfocar) {
    tbody.insertAdjacentHTML("beforeend", htmlFila(++contador));
    var tr = tbody.lastElementChild;
    if (enfocar) {
      tr.scrollIntoView({ block: "center", behavior: "smooth" });
      campo(tr, "descripcion").focus();
    }
    return tr;
  }

  function filaVacia(tr) {
    var hayTexto = Array.prototype.some.call(tr.querySelectorAll("input[type=text]"), function (i) { return i.value.trim(); });
    return !hayTexto && !tr.querySelector("input[type=radio]:checked");
  }

  function borrarFila(tr) {
    cerrarMenu();
    if (tbody.rows.length === 1) {                 // siempre queda al menos una fila: se limpia
      Array.prototype.forEach.call(tr.querySelectorAll("input[type=text]"), function (i) { i.value = ""; });
      Array.prototype.forEach.call(tr.querySelectorAll("input[type=radio]"), function (r) { r.checked = false; r.dataset.was = "0"; });
      aplicarReglas(tr);
      return;
    }
    if (filaActiva === tr) filaActiva = null;
    tr.remove();
  }

  function eliminarFila(tr) {
    if (filaVacia(tr) || !window.Swal) {
      if (filaVacia(tr) || confirm("Esta fila tiene datos. ¿Quieres eliminarla?")) borrarFila(tr);
      return;
    }
    Swal.fire({
      icon: "warning", title: "¿Eliminar esta fila?", text: "Tiene datos escritos.",
      showCancelButton: true, confirmButtonText: "Eliminar", cancelButtonText: "Cancelar",
      confirmButtonColor: "#c0392b"
    }).then(function (r) { if (r.isConfirmed) borrarFila(tr); });
  }

  function marcarFila(tr) {
    if (filaActiva && filaActiva !== tr) filaActiva.classList.remove("eq-activa");
    filaActiva = tr;
    tr.classList.add("eq-activa");
  }

  /* ===================== reglas por descripción ======================== */
  // TELEFONO y CONTROL: la columna Nº SERIE pasa a ser una CANTIDAD y solo se pueden RETIRAR (R).
  function aplicarReglas(tr) {
    var cant = esCantidad(campo(tr, "descripcion").value);
    var s = serie(tr), nuevo = cant ? "cantidad" : "serie";
    if (s.dataset.modo !== nuevo) s.value = "";
    s.dataset.modo = nuevo;
    s.placeholder = cant ? "Cantidad" : "";
    s.setAttribute("inputmode", cant ? "numeric" : "text");
    tr.querySelector(".eq-lupa").hidden = cant;     // la lupa solo se usa con números de serie

    var I = radio(tr, "I"), R = radio(tr, "R");
    I.disabled = cant;
    I.closest("td").classList.toggle("eq-bloq", cant);
    I.closest("td").title = cant ? "Este equipo solo se puede retirar" : "";
    if (cant) { I.checked = false; R.checked = true; I.dataset.was = "0"; R.dataset.was = "1"; }
  }

  // Si cambia la descripción o la marca, se borra lo que ya no corresponde
  function limpiarDependientes(tr) {
    var d = campo(tr, "descripcion").value.trim();
    var m = campo(tr, "marca"), mo = campo(tr, "modelo");
    var dk = d ? clave(CAT.equipos, d) : null;
    if (m.value) {
      if (!d) m.value = "";
      else if (dk && !clave(CAT.equipos[dk], m.value)) m.value = "";
    }
    if (mo.value) {
      if (!m.value.trim()) mo.value = "";
      else {
        var mk = dk ? clave(CAT.equipos[dk], m.value) : null;
        var modelos = mk ? CAT.equipos[dk][mk] : [];
        if (modelos.length && !modelos.some(function (x) { return norm(x) === norm(mo.value.trim()); })) mo.value = "";
      }
    }
    aplicarReglas(tr);
  }

  // Opciones que corresponden a cada celda
  function datos(input) {
    if (input.dataset.campo === "serie") return { lista: CAT.cantidades };
    var tr = input.closest("tr"), tipo = input.dataset.lista;
    if (tipo === "descripcion") return { lista: CAT.descripciones };
    var desc = campo(tr, "descripcion").value.trim();
    var dk = desc ? clave(CAT.equipos, desc) : null;
    if (tipo === "marca") {
      if (!desc) return { lista: [], aviso: "Primero elige la descripción" };
      if (!dk) return { lista: [], aviso: "Sin marcas registradas: escribe la marca" };
      return { lista: Object.keys(CAT.equipos[dk]) };
    }
    var marca = campo(tr, "marca").value.trim();
    if (!marca) return { lista: [], aviso: "Primero elige la marca" };
    var mk = dk ? clave(CAT.equipos[dk], marca) : null;
    var modelos = mk ? CAT.equipos[dk][mk] : [];
    if (!modelos.length) return { lista: [], vacio: true };      // modelo libre: no se muestra lista
    return { lista: modelos };
  }

  /* ============================== menú ================================ */
  function pintarMenu() {
    var d = datos(actual), lista = d.lista;
    var q = norm(actual.value.trim());
    items = lista.filter(function (o) { return norm(o).indexOf(q) !== -1; });
    menu.innerHTML = "";

    if (!items.length) {
      var vacio = document.createElement("li");
      vacio.className = "eq-vacio";
      vacio.textContent = d.aviso || (lista.length
        ? (PERMITIR_TEXTO_LIBRE ? "Sin coincidencias: se guardará lo que escribas" : "Sin coincidencias")
        : "Sin opciones");
      menu.appendChild(vacio);
    }
    items.forEach(function (o) {
      var li = document.createElement("li");
      li.setAttribute("role", "option");
      var pos = q ? norm(o).indexOf(q) : -1;
      if (pos >= 0) {                                  // resalta lo que coincide
        li.appendChild(document.createTextNode(o.slice(0, pos)));
        var m = document.createElement("mark");
        m.textContent = o.slice(pos, pos + q.length);
        li.appendChild(m);
        li.appendChild(document.createTextNode(o.slice(pos + q.length)));
      } else { li.textContent = o; }
      // mousedown evita que la celda pierda el foco antes de elegir
      li.addEventListener("mousedown", function (e) { e.preventDefault(); elegir(o); });
      menu.appendChild(li);
    });
    activo = items.length ? 0 : -1;
    marcarItem();
    posicionarMenu();
  }

  function marcarItem() {
    Array.prototype.forEach.call(menu.querySelectorAll("li[role=option]"), function (li, i) {
      li.classList.toggle("eq-activo", i === activo);
      if (i === activo) li.scrollIntoView({ block: "nearest" });
    });
  }

  function posicionarMenu() {
    if (!actual || menu.hidden) return;
    var r = actual.getBoundingClientRect();
    var vv = window.visualViewport;
    var vTop = vv ? vv.offsetTop : 0, vAlto = vv ? vv.height : window.innerHeight;
    var abajo = vTop + vAlto - r.bottom - 8, arriba = r.top - vTop - 8;
    var ancho = Math.max(r.width, 190);
    menu.style.width = ancho + "px";
    var izq = Math.max(4, Math.min(r.left, window.innerWidth - ancho - 4));
    menu.style.left = izq + "px";

    var abrirArriba = abajo < 170 && arriba > abajo;
    var espacio = Math.max(110, Math.min(260, abrirArriba ? arriba : abajo));
    menu.style.maxHeight = espacio + "px";
    if (abrirArriba) {
      menu.style.top = Math.max(vTop + 4, r.top - menu.offsetHeight - 2) + "px";
    } else {
      menu.style.top = (r.bottom + 2) + "px";
    }
  }

  function abrirMenu(input) {
    if (datos(input).vacio) { cerrarMenu(); return; }
    actual = input; menu.hidden = false; pintarMenu();
  }
  function cerrarMenu() { menu.hidden = true; actual = null; activo = -1; }

  function siguienteCampo(input) {
    var campos = Array.prototype.slice.call(input.closest("tr").querySelectorAll("input[type=text]"));
    var sig = campos[campos.indexOf(input) + 1];
    if (sig) sig.focus();
  }

  function elegir(valor) {
    var input = actual;
    if (!input) return;
    input.value = valor;
    cerrarMenu();
    limpiarDependientes(input.closest("tr"));
    siguienteCampo(input);                         // avanza solo a la siguiente celda
  }

  function confirmarCelda(input) {
    var lista = datos(input).lista;
    var texto = norm(input.value.trim());
    var exacto = lista.filter(function (o) { return norm(o) === texto; })[0];
    if (exacto) input.value = exacto;
    else if (!PERMITIR_TEXTO_LIBRE && input.value) input.value = "";
    limpiarDependientes(input.closest("tr"));
  }

  /* ============================ escáner ============================== */
  function abrirEscaner(tr) {
    if (!window.EscanerSerie) {
      aviso("error", "Escáner no disponible", "No se encontró js/scanner.js en el proyecto.");
      return;
    }
    cerrarMenu();
    marcarFila(tr);
    var s = serie(tr);
    EscanerSerie.abrir({
      alLeer: function (texto) {
        s.value = String(texto).toUpperCase().trim();
        s.classList.remove("eq-err");
        registrarSerie(tr, s.value);
        s.focus();                       // se queda en la celda escaneada
      },
      alError: function (msg) { aviso("error", "No se pudo usar la cámara", msg); }
    });
  }

  // Guarda CADA lectura en el arreglo "series"
  function registrarSerie(tr, valor) {
    var repetida = Array.prototype.some.call(tbody.rows, function (f) {
      return f !== tr && serie(f).value.trim() === valor;
    });
    series.push({
      serie: valor,
      fila_id: Number(tr.dataset.id),
      descripcion: campo(tr, "descripcion").value.trim(),
      marca: campo(tr, "marca").value.trim(),
      modelo: campo(tr, "modelo").value.trim(),
      tipo: radio(tr, "I").checked ? "I" : (radio(tr, "R").checked ? "R" : ""),
      fecha: new Date().toISOString()
    });
    if (repetida && window.Swal) {
      Swal.fire({ toast: true, position: "top", icon: "warning", timer: 3500, showConfirmButton: false,
                  title: "La serie " + valor + " ya está en otra fila" });
    }
  }

  /* ============================ validación =========================== */
  function limpiarErrores() {
    Array.prototype.forEach.call(tbody.querySelectorAll(".eq-err"), function (e) { e.classList.remove("eq-err"); });
  }

  function validar() {
    limpiarErrores();
    var errores = [], primero = null;
    function fallo(el) { if (!primero) primero = el; }

    Array.prototype.forEach.call(tbody.rows, function (tr, i) {
      var I = radio(tr, "I").checked, R = radio(tr, "R").checked;
      var f = {
        descripcion: campo(tr, "descripcion").value.trim(),
        marca: campo(tr, "marca").value.trim(),
        modelo: campo(tr, "modelo").value.trim(),
        serie: serie(tr).value.trim(),
        mac: mac(tr).value.trim()
      };
      var hayDatos = Object.keys(f).some(function (k) { return f[k]; });
      if (!I && !R && !hayDatos) return;            // fila vacía: se ignora

      var n = i + 1;
      if (!I && !R) {
        errores.push("Equipo " + n + ": selecciona si es INSTALADO (I) o RETIRADO (R).");
        Array.prototype.forEach.call(tr.querySelectorAll("td:nth-child(-n+2)"), function (c) { c.classList.add("eq-err"); });
        fallo(radio(tr, "I").closest("td"));
        return;
      }
      var faltan = [];
      [["descripcion", "descripción", campo(tr, "descripcion")],
       ["marca", "marca", campo(tr, "marca")],
       ["serie", serie(tr).dataset.modo === "cantidad" ? "cantidad" : "número de serie", serie(tr)]
      ].forEach(function (c) {
        if (!f[c[0]]) { faltan.push(c[1]); c[2].classList.add("eq-err"); fallo(c[2]); }
      });
      if (faltan.length) errores.push("Equipo " + n + ": falta " + faltan.join(", ") + ".");
    });

    if (!errores.length) return true;

    var html = '<ul style="text-align:left;margin:0;padding-left:20px;line-height:1.6">' +
      errores.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ul>";
    var despues = function () {
      if (!primero) return;
      primero.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
      if (esTexto(primero)) primero.focus();
    };
    if (window.Swal) {
      Swal.fire({ icon: "error", title: "Revisa los equipos (tabla 1.4)", html: html,
                  confirmButtonText: "Entendido", confirmButtonColor: COLOR_BOTON }).then(despues);
    } else { alert(errores.join("\n")); despues(); }
    return false;
  }

  /* ===================== datos hacia el resto del acta =============== */
  // Texto para "Copiar Plantilla": mismo formato de siempre ("✔ SERIE")
  function paraPlantilla() {
    var inst = [], ret = [];
    Array.prototype.forEach.call(tbody.rows, function (tr) {
      var I = radio(tr, "I").checked, R = radio(tr, "R").checked;
      if (!I && !R) return;
      var s = serie(tr);
      var texto = s.dataset.modo === "cantidad"
        ? s.value.trim() + " " + campo(tr, "descripcion").value.trim()      // ej. "2 TELEFONO"
        : s.value.trim();
      (I ? inst : ret).push("✔ " + texto);
    });
    return { instalados: inst, retirados: ret };
  }

  // Filas completas (para guardar en la base de datos)
  function obtenerEquipos() {
    var filas = [];
    Array.prototype.forEach.call(tbody.rows, function (tr) {
      var I = radio(tr, "I").checked, R = radio(tr, "R").checked;
      var f = {
        tipo: I ? "I" : (R ? "R" : ""),
        descripcion: campo(tr, "descripcion").value.trim(),
        marca: campo(tr, "marca").value.trim(),
        modelo: campo(tr, "modelo").value.trim(),
        serie: serie(tr).dataset.modo === "cantidad" ? "" : serie(tr).value.trim(),
        cantidad: serie(tr).dataset.modo === "cantidad" ? Number(serie(tr).value) || 0 : null,
        mac: mac(tr).value.trim()
      };
      if (f.tipo || f.descripcion || f.marca || f.modelo || f.serie || f.cantidad || f.mac) filas.push(f);
    });
    return filas;
  }

  // Deja la tabla igual al formulario impreso mientras html2canvas toma la imagen
  function modoCaptura(activar) {
    if (activar) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      cerrarMenu();
    }
    acta.classList.toggle("eq-captura", !!activar);
  }

  /* ============================== eventos ============================ */
  function conectarEventos() {
    // Resaltar la fila tocada (también al tocar las casillas I / R)
    tbody.addEventListener("pointerdown", function (e) {
      var tr = e.target.closest("tr");
      if (tr) marcarFila(tr);
    });

    tbody.addEventListener("focusin", function (e) {
      var t = e.target, tr = t.closest("tr");
      if (!tr) return;
      marcarFila(tr);
      if (esLista(t)) abrirMenu(t);
      // en celulares, que el teclado no tape la celda
      if (esTexto(t) && window.matchMedia("(pointer:coarse)").matches) {
        setTimeout(function () {
          if (document.activeElement === t) t.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
        }, 300);
      }
    });

    tbody.addEventListener("click", function (e) {
      var t = e.target;
      if (esLista(t)) { abrirMenu(t); return; }

      var lupa = t.closest(".eq-lupa");
      if (lupa) { abrirEscaner(lupa.closest("tr")); return; }

      var del = t.closest(".eq-del");
      if (del) { eliminarFila(del.closest("tr")); return; }

      var bloq = t.closest("td.eq-bloq");
      if (bloq) { aviso("info", "Solo se puede retirar", "TELEFONO y CONTROL solo se pueden RETIRAR (R), no instalar."); return; }

      // I / R: tocar de nuevo una casilla marcada la desmarca (igual que el resto del acta)
      if (t.matches && t.matches("input[type=radio]")) {
        var tr = t.closest("tr");
        if (t.dataset.was === "1") { t.checked = false; t.dataset.was = "0"; }
        else {
          Array.prototype.forEach.call(tr.querySelectorAll("input[type=radio]"), function (r) { r.dataset.was = "0"; });
          t.dataset.was = t.checked ? "1" : "0";
        }
        Array.prototype.forEach.call(tr.querySelectorAll("td.eq-err"), function (c) { c.classList.remove("eq-err"); });
      }
    });

    tbody.addEventListener("input", function (e) {
      var t = e.target;
      if (!esTexto(t)) return;
      mayusculas(t);
      t.classList.remove("eq-err");
      if (t.dataset.lista === "descripcion") aplicarReglas(t.closest("tr"));
      if (esLista(t)) abrirMenu(t);
    });

    tbody.addEventListener("keydown", function (e) {
      var t = e.target;
      if (esLista(t) && !menu.hidden) {
        if (e.key === "ArrowDown") { e.preventDefault(); if (items.length) activo = (activo + 1) % items.length; marcarItem(); return; }
        if (e.key === "ArrowUp")   { e.preventDefault(); if (items.length) activo = (activo - 1 + items.length) % items.length; marcarItem(); return; }
        if (e.key === "Escape")    { cerrarMenu(); return; }
        if (e.key === "Enter") {
          e.preventDefault();
          if (activo >= 0) elegir(items[activo]);
          else { confirmarCelda(t); cerrarMenu(); siguienteCampo(t); }   // texto libre
          return;
        }
      }
      // Enter en el MAC/PON de la última fila agrega otra fila
      if (e.key === "Enter" && t.dataset && t.dataset.campo === "mac" && t.value.trim() && t.closest("tr") === tbody.lastElementChild) {
        e.preventDefault();
        agregarFila(true);
      }
    });

    tbody.addEventListener("focusout", function (e) {
      var t = e.target;
      if (!esTexto(t)) return;
      t.value = t.value.trim();
      if (esLista(t)) { confirmarCelda(t); if (actual === t) cerrarMenu(); }
    });

    document.getElementById("eqAgregar").addEventListener("click", function () { agregarFila(true); });

    window.addEventListener("resize", posicionarMenu);
    window.addEventListener("scroll", function () {
      posicionarMenu();
      tabla.classList.toggle("eq-desplazada", window.pageXOffset > 2);   // sombra de las columnas fijas
    }, true);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", posicionarMenu);
  }

  /* ============================== inicio ============================= */
  function iniciar() {
    acta = document.getElementById("acta");
    tabla = document.getElementById("tablaEquipos");
    tbody = document.getElementById("eqBody");
    menu = document.getElementById("eqMenu");
    if (!acta || !tabla || !tbody || !menu) return;
    for (var i = 0; i < FILAS_INICIALES; i++) agregarFila(false);
    Array.prototype.forEach.call(tbody.rows, aplicarReglas);
    conectarEventos();
  }

  window.EquiposTabla = {
    validar: validar,
    paraPlantilla: paraPlantilla,
    obtenerEquipos: obtenerEquipos,
    modoCaptura: modoCaptura,
    agregarFila: agregarFila,
    series: series
  };
  window.seriesEscaneadas = series;        // mismo arreglo, con un nombre fácil de recordar

  // Las filas se crean al terminar de cargar, DESPUÉS de los controles de index.js
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
