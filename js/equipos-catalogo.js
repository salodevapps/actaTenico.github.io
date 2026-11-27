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

   NOTA: lista armada con información pública de Claro Perú (2026). Los modelos
   en [] vacío se escriben a mano. Ajusta con lo que realmente entrega tu almacén.
   ===================================================================== */
window.EQUIPOS_CATALOGO = {
  descripciones: [
    "DECO HD", "EMTA", "ONT", "IPTV", "DECO BASICO", "REPETIDOR MESH",
    "REPETIDOR PLUME", "SWITCH", "IPTV SOUND BOX", "TELEFONO", "CONTROL"
  ],

  cantidad: ["TELEFONO", "CONTROL"],
  cantidades: ["1", "2", "3", "4", "5"],

  equipos: {
    /* FTTH */
    "ONT": {
      "HUAWEI":  ["HG8145V5", "EG8145V5", "HG8145X6", "HG8245H"],
      "ZTE":     ["F680", "F670L"],
      "NOKIA":   ["G-140W-C"]
    },
    /* HFC (cable módem con telefonía) */
    "EMTA": {
      "ARRIS":       ["TG2482A"],
      "TECHNICOLOR": ["CGA2121"],
      "SAGEMCOM":    ["F@ST 3890 V3"]
    },
    /* Decodificadores Claro TV+ */
    "DECO HD":        { "ZTE": ["B866V2-H"], "SAGEMCOM": [] },
    "DECO BASICO":    { "ZTE": [], "SAGEMCOM": [] },
    "IPTV":           { "ZTE": ["B866V2-H"], "SAGEMCOM": [] },
    "IPTV SOUND BOX": { "SAGEMCOM": ["VSB3918"] },
    "SWITCH":         { "TP-LINK": [], "D-LINK": [], "HUAWEI": [], "CISCO": [] },
    /* WiFi Mesh (repetidores de la tienda Claro Perú) */
    "REPETIDOR MESH": {
      "TP-LINK": ["DECO X50", "DECO X55", "DECO X60", "DECO X80", "DECO X650", "DECO BE65", "DECO BE85"],
      "HUAWEI":  ["WIFI MESH 3", "WIFI MESH X1 PRO"],
      "XIAOMI":  ["MESH AX3000", "AX3000", "BE3600"]
    },
    "REPETIDOR PLUME": { "PLUME": [] },
    "TELEFONO":        { "PANASONIC": [], "GRANDSTREAM": [], "YEALINK": [] },
    "CONTROL":         { "HUAWEI": [], "ZTE": [], "SKYWORTH": [] }
  }
};
