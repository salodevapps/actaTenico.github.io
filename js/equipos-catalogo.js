/* =====================================================================
   equipos-catalogo.js — Catálogo de la tabla 1.4 (equipos I / R)
   ---------------------------------------------------------------------
   ESTE ES EL ÚNICO ARCHIVO QUE DEBES EDITAR para cambiar las listas.

   - descripciones : opciones de la columna DESCRIPCIÓN (en este orden).
   - cantidad      : descripciones que se registran por CANTIDAD (no llevan
                     número de serie) y que solo se pueden RETIRAR.
   - cantidades    : lista que aparece en la columna Nº SERIE para esas
                     descripciones.
   - equipos       : DESCRIPCIÓN -> MARCA -> [modelos].
                     Un arreglo vacío [] significa que el técnico escribe
                     el modelo a mano.

   NOTA: el modelo se escribe a mano (no es obligatorio): por eso los [] están vacíos.
   ===================================================================== */
window.EQUIPOS_CATALOGO = {
  descripciones: [
    "DECO HD", "EMTA", "ONT", "IPTV", "DECO BASICO", "REPETIDOR MESH",
    "REPETIDOR PLUME", "SWITCH", "IPTV SOUND BOX", "TELEFONO", "CONTROL"
  ],

  cantidad: ["TELEFONO", "CONTROL"],
  cantidades: ["1", "2", "3", "4", "5"],

  equipos: {
    "ONT":             { "ZTE": [], "HUAWEI": [], "SAGEMCOM": [] },
    "EMTA":            { "ARRIS": [], "SAGEMCOM": [], "INFINITY": [], "CISCO": [] },
    "DECO HD":         { "MOTOROLA": [], "ARRIS": [] },
    "DECO BASICO":     { "MOTOROLA": [], "ARRIS": [] },
    "IPTV":            { "ZTE": [], "SHENZHEN SEI": [] },
    "IPTV SOUND BOX":  { "SAGEMCOM": [] },
    "SWITCH":          { "TP-LINK": [], "D-LINK": [], "HUAWEI": [], "CISCO": [] },
    "REPETIDOR MESH":  { "ZTE": [], "HUAWEI": [] },
    "REPETIDOR PLUME": { "AX3000": [], "CASTLENET": [] },
    "TELEFONO":        { "PANASONIC": [], "GRANDSTREAM": [], "YEALINK": [] },
    "CONTROL":         { "HUAWEI": [], "ZTE": [], "SKYWORTH": [] }
  }
};
