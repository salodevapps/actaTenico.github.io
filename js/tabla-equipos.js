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
      '<td>' + txt("txtMacEquipo", 'data-campo="mac" aria-label="MAC o PON"') + '</td>' +
      '<td class="eq-celda-del"><button type="button" class="eq-del" aria-label="Eliminar fila" title="Eliminar fila">' + SVG_BASURA + '</button></td>' +
      '</tr>';
  }

  function agregarFila(enfocar) {
    tbody.insertAdjacentHTML("beforeend", htmlFila(++contador));
    var tr = tbody.lastElementChild;
    if (enfocar) {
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
      ajustarAnchoDescripcion();
      return;
    }
    if (filaActiva === tr) filaActiva = null;
    tr.remove();
    ajustarAnchoDescripcion();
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

  function verEnMenu(li) {                      // desplaza SOLO la lista, nunca la página
    if (li.offsetTop < menu.scrollTop) menu.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = li.offsetTop + li.offsetHeight - menu.clientHeight;
  }
  function marcarItem() {
    Array.prototype.forEach.call(menu.querySelectorAll("li[role=option]"), function (li, i) {
      li.classList.toggle("eq-activo", i === activo);
      if (i === activo) verEnMenu(li);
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

  // Al terminar la serie: cierra el teclado y desliza la tabla al inicio (I / R / DESCRIPCIÓN)
  function volverAlInicio(input) {
    if (input && input.blur) input.blur();
    cerrarMenu();
    ultimoX = 0;
    window.scrollTo({ left: 0, top: window.pageYOffset, behavior: "smooth" });
  }

  function siguienteCampo(input) {
    var tr = input.closest("tr");
    if (input.dataset.lista === "marca") { serie(tr).focus(); return; }   // de MARCA salta directo a Nº SERIE
    if (input.dataset.campo === "serie") { volverAlInicio(input); return; } // serie (o cantidad) lista: vuelve al inicio
    var campos = Array.prototype.slice.call(tr.querySelectorAll("input[type=text]"));
    var sig = campos[campos.indexOf(input) + 1];
    if (sig) sig.focus();
  }

  function elegir(valor) {
    var input = actual;
    if (!input) return;
    input.value = valor;
    cerrarMenu();
    limpiarDependientes(input.closest("tr"));
    ajustarAnchoDescripcion();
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
        if (registrarSerie(tr, s.value)) volverAlInicio(s);              // serie escaneada: vuelve al inicio de la tabla
      },
      alError: function (msg) { aviso("error", "No se pudo usar la cámara", msg); }
    });
  }

  // Guarda CADA lectura en el arreglo "series"
  function numeroFila(tr) { return Array.prototype.indexOf.call(tbody.rows, tr) + 1; }
  function filaConSerie(valor, excepto) {
    var u = valor.trim().toUpperCase();
    return Array.prototype.filter.call(tbody.rows, function (f) {
      var s = serie(f);
      return f !== excepto && s.dataset.modo !== "cantidad" && s.value.trim().toUpperCase() === u && u !== "";
    })[0] || null;
  }

  // Alerta de serie repetida (mismo estilo que los demás avisos del acta)
  function avisarDuplicada(valor, nueva, existente) {
    var cel1 = serie(existente), cel2 = serie(nueva);
    cel1.classList.add("eq-err"); cel2.classList.add("eq-err");
    var d = campo(existente, "descripcion").value.trim();
    var html =
      '<div style="font-size:15px;line-height:1.5">La serie</div>' +
      '<div style="margin:8px auto;padding:8px 12px;display:inline-block;background:#fff3c4;border:1px solid #f2a63b;border-radius:6px;font-weight:bold;font-size:18px;letter-spacing:.5px;word-break:break-all">' + valor.replace(/</g, "&lt;") + '</div>' +
      '<div style="font-size:15px;line-height:1.5">ya está registrada en el <b>equipo ' + numeroFila(existente) + '</b>' + (d ? ' (' + d.replace(/</g, "&lt;") + ')' : '') + '.</div>';
    var despues = function () {
      nueva.scrollIntoView({ block: "center", inline: "nearest" });
      serie(nueva).focus({ preventScroll: true });
    };
    if (window.Swal) {
      Swal.fire({ icon: "warning", title: "Serie duplicada", html: html,
                  confirmButtonText: "Entendido", confirmButtonColor: COLOR_BOTON,
                  returnFocus: false, scrollbarPadding: false, heightAuto: false }).then(despues);
    } else { alert("Serie duplicada: " + valor); despues(); }
  }

  // Guarda CADA lectura en el arreglo "series"; si la serie ya está en otra fila, avisa y no la deja repetida
  function registrarSerie(tr, valor) {
    var existente = filaConSerie(valor, tr);
    if (existente) {
      serie(tr).value = "";                          // la lectura repetida no se guarda
      avisarDuplicada(valor, tr, existente);
      return false;
    }
    series.push({
      serie: valor,
      fila_id: Number(tr.dataset.id),
      descripcion: campo(tr, "descripcion").value.trim(),
      marca: campo(tr, "marca").value.trim(),
      modelo: campo(tr, "modelo").value.trim(),
      tipo: radio(tr, "I").checked ? "I" : (radio(tr, "R").checked ? "R" : ""),
      fecha: new Date().toISOString()
    });
    return true;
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

    // Series repetidas (también las escritas a mano)
    var vistas = {};
    Array.prototype.forEach.call(tbody.rows, function (tr) {
      var s = serie(tr), v = s.value.trim().toUpperCase();
      if (!v || s.dataset.modo === "cantidad") return;
      if (vistas[v]) {
        errores.push("Equipo " + numeroFila(tr) + ": la serie " + v + " está repetida (ya está en el equipo " + numeroFila(vistas[v]) + ").");
        s.classList.add("eq-err"); serie(vistas[v]).classList.add("eq-err");
        fallo(s);
      } else vistas[v] = tr;
    });

    if (!errores.length) return true;

    var html = '<ul style="text-align:left;margin:0;padding-left:20px;line-height:1.6">' +
      errores.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ul>";
    var despues = function () {
      if (!primero) return;
      var tr = primero.closest("tr");
      if (tr) marcarFila(tr);                              // resalta la fila del error
      tabla.classList.add("eq-enfocada"); ajustarAnchoDescripcion();   // escala normal de edición, sin saltos
      primero.scrollIntoView({ block: "center", inline: "nearest" });
      if (esTexto(primero)) primero.focus({ preventScroll: true });
    };
    if (window.Swal) {
      Swal.fire({ icon: "error", title: "Revisa los equipos (tabla 1.4)", html: html,
                  confirmButtonText: "Entendido", confirmButtonColor: COLOR_BOTON,
                  returnFocus: false, scrollbarPadding: false, heightAuto: false }).then(despues);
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
  var estadoCaptura = null;
  function modoCaptura(activar) {
    if (activar) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      cerrarMenu();
      estadoCaptura = { desplazada: tabla.classList.contains("eq-desplazada"), enfocada: tabla.classList.contains("eq-enfocada") };
      tabla.classList.remove("eq-desplazada", "eq-enfocada");
      ajustarAnchoDescripcion();
    } else if (estadoCaptura) {
      tabla.classList.toggle("eq-desplazada", estadoCaptura.desplazada);
      tabla.classList.toggle("eq-enfocada", estadoCaptura.enfocada);
      ajustarAnchoDescripcion();
      estadoCaptura = null;
    }
    var cols = tabla.querySelectorAll("colgroup col");
    if (cols.length >= 8) {
      if (activar) { cols[7].dataset.w = cols[7].style.width; cols[7].style.width = "0px"; cols[6].dataset.w = cols[6].style.width; cols[6].style.width = (parseFloat(cols[6].style.width) + 26) + "px"; }
      else if (cols[7].dataset.w !== undefined) { cols[7].style.width = cols[7].dataset.w; cols[6].style.width = cols[6].dataset.w; delete cols[7].dataset.w; delete cols[6].dataset.w; }
    }
    acta.classList.toggle("eq-captura", !!activar);
  }

  // Opciones de html2canvas (Descargar y Compartir): las mismas que tenía el acta originalmente
  function opcionesCaptura() {
    // Alta definición: escala entera (bordes de 1 px nítidos), hasta 3x, cuidando el límite de píxeles del celular
    var alto = acta.offsetHeight || 1600;
    var escala = Math.max(2, Math.min(3, Math.floor(Math.sqrt(15000000 / (990 * alto)) * 10) / 10));
    return { scale: escala, width: 990, backgroundColor: "#ffffff", logging: false, imageTimeout: 0 };
  }
  // (sin cambios de posición: la captura se toma como antes)
  function irAlOrigen() { return function () {}; }

  /* ====== ancho de DESCRIPCIÓN según el contenido (la tabla mantiene 950 px) ====== */
  var ANCHO_TABLA = 950, FIJAS = 26 + 26 + 105 + 125 + 255 + 26;   // I, R, MARCA, MODELO, SERIE, columna de eliminar
  var ctxMedida = document.createElement("canvas").getContext("2d");
  function ajustarAnchoDescripcion() {
    var cols = tabla.querySelectorAll("colgroup col");
    if (cols.length < 8) return;
    var primera = campo(tbody.rows[0], "descripcion");
    ctxMedida.font = "13px OpenRegular, 'Open Sans', Arial, sans-serif";
    var max = ctxMedida.measureText("DESCRIPCIÓN").width * 1.1;
    Array.prototype.forEach.call(tbody.querySelectorAll('[data-lista="descripcion"]'), function (i) {
      var w = ctxMedida.measureText(i.value.toUpperCase()).width;
      if (w > max) max = w;
    });
    var desc = Math.max(110, Math.min(260, Math.ceil(max) + 16));
    var del = tabla.classList.contains("eq-enfocada") ? 40 : 26;       // botón eliminar: cuadrado (alto de fila = ancho)
    cols[2].style.width = desc + "px";
    cols[7].style.width = del + "px";
    cols[6].style.width = (ANCHO_TABLA - (FIJAS - 26) - del - desc) + "px";   // el MAC / PON compensa
  }

  /* ====== escala "1": toda la tabla se agranda al tocarla, y vuelve a normal al tocar fuera ====== */
  function ampliar(ref) {
    if (tabla.classList.contains("eq-enfocada")) return;
    // Al agrandar las filas, la celda tocada bajaría en pantalla: se compensa para que NO se mueva el acta
    var antes = ref && ref.getBoundingClientRect ? ref.getBoundingClientRect().top : null;
    tabla.classList.add("eq-enfocada");
    ajustarAnchoDescripcion();
    if (antes !== null) {
      var despues = ref.getBoundingClientRect().top;
      if (Math.abs(despues - antes) > 0.5) window.scrollBy(0, despues - antes);
    }
  }
  function dentroDeTabla(el) {
    return !!(el && el.closest && (el.closest("#tablaEquipos") || el.closest("#eqMenu") || el.closest(".swal2-container") || el.closest(".esc-top, .esc-win, .esc-x, .esc-hint, [class^=esc-]")));
  }

  /* ====== al deslizar, las columnas se detienen justo después de las columnas fijas ====== */
  var tocando = false, ultimoX = 0, tSnap = null;
  function ajustarDeslizamiento() {
    if (tocando) return;
    var x = window.pageXOffset;
    if (Math.abs(x - ultimoX) < 1) return;               // solo si se deslizó en horizontal
    var heads = tabla.querySelectorAll("thead td");
    var fijo = heads[0].offsetWidth + heads[1].offsetWidth + heads[2].offsetWidth;   // ancho de I + R + DESCRIPCIÓN
    var max = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
    var puntos = [0];
    for (var i = 3; i < heads.length - 1; i++) {
      var p = heads[i].getBoundingClientRect().left + x - fijo;
      if (p > 0 && p <= max) puntos.push(p);
    }
    var mejor = puntos.reduce(function (a, b) { return Math.abs(b - x) < Math.abs(a - x) ? b : a; });
    ultimoX = mejor;
    if (Math.abs(mejor - x) > 1.5) window.scrollTo({ left: mejor, top: window.pageYOffset, behavior: "smooth" });
  }
  function programarAjuste() {
    clearTimeout(tSnap);
    tSnap = setTimeout(ajustarDeslizamiento, 160);
  }

  /* ============================== eventos ============================ */
  function conectarEventos() {
    // Resaltar la fila tocada (también al tocar las casillas I / R)
    tbody.addEventListener("pointerdown", function (e) {
      var tr = e.target.closest("tr");
      if (tr) marcarFila(tr);
    });
    // cualquier toque dentro de la tabla (I, R, encabezado, celdas) la agranda
    tabla.addEventListener("click", function (e) { ampliar(e.target); });
    // un toque o foco fuera de la tabla la devuelve a su tamaño normal
    document.addEventListener("pointerdown", function (e) {
      if (!dentroDeTabla(e.target)) { tabla.classList.remove("eq-enfocada"); ajustarAnchoDescripcion(); }
    }, true);
    document.addEventListener("focusin", function (e) {
      if (!dentroDeTabla(e.target)) { tabla.classList.remove("eq-enfocada"); ajustarAnchoDescripcion(); }
    });
    document.addEventListener("touchstart", function () { tocando = true; clearTimeout(tSnap); }, { passive: true });
    document.addEventListener("touchend", function () { tocando = false; programarAjuste(); }, { passive: true });

    tbody.addEventListener("focusin", function (e) {
      var t = e.target, tr = t.closest("tr");
      if (!tr) return;
      marcarFila(tr);
      ampliar(t);
      if (esLista(t)) abrirMenu(t);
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
      if (t.dataset.lista === "descripcion") { aplicarReglas(t.closest("tr")); ajustarAnchoDescripcion(); }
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
      // Enter en Nº SERIE (escrita a mano): vuelve al inicio de la tabla
      if (e.key === "Enter" && t.dataset && t.dataset.campo === "serie" && t.value.trim()) {
        e.preventDefault();
        volverAlInicio(t);
        return;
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

    document.getElementById("eqAgregar").addEventListener("click", function () { agregarFila(false); });   // sin enfocar la celda nueva

    window.addEventListener("resize", posicionarMenu);
    window.addEventListener("scroll", function () {
      posicionarMenu();
      tabla.classList.toggle("eq-desplazada", window.pageXOffset > 2);   // sombra de las columnas fijas
      programarAjuste();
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
    ajustarAnchoDescripcion();
    conectarEventos();
  }

  window.EquiposTabla = {
    validar: validar,
    paraPlantilla: paraPlantilla,
    obtenerEquipos: obtenerEquipos,
    modoCaptura: modoCaptura,
    opcionesCaptura: opcionesCaptura,
    irAlOrigen: irAlOrigen,
    agregarFila: agregarFila,
    // Vuelve a aplicar las reglas de cada fila sin perder la serie/cantidad (lo usa "Recuperar")
    refrescar: function () {
      Array.prototype.forEach.call(tbody.rows, function (tr) {
        var s = serie(tr), v = s.value;
        aplicarReglas(tr);
        s.value = v;
      });
      ajustarAnchoDescripcion();
    },
    series: series
  };
  window.seriesEscaneadas = series;        // mismo arreglo, con un nombre fácil de recordar

  // Las filas se crean al terminar de cargar, DESPUÉS de los controles de index.js
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
