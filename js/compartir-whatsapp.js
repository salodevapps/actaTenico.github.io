/* compartir-whatsapp.js — botón "Compartir": imagen del acta + plantilla.
   Va en su propio archivo y se engancha por delegación de eventos, así funciona
   aunque index.js falle más arriba. Cualquier error se muestra en pantalla. */
// ===================== Compartir acta por WhatsApp =====================
// Genera la imagen del acta (igual que "Descargar") y abre el menú de compartir
// del celular con la imagen adjunta. Si el navegador no lo permite, descarga la
// imagen y abre WhatsApp para adjuntarla.
function compartirActaWhatsApp(){
    // Misma función de "Copiar Plantilla": valida, arma el texto y lo copia al portapapeles
    window.ultimaPlantilla = null;
    window.plantillaSilenciosa = true;
    btnCopiar.click();
    window.plantillaSilenciosa = false;
    const plantilla = window.ultimaPlantilla;
    if (!plantilla) return;           // la validación ya mostró el error
    if (window.sumarVisita) window.sumarVisita();   // compartir también suma al contador de visitas

    const sot = ($("#sot").val() || "acta").trim();
    const nombreArchivo = sot + ".png";
    const objetivo = document.querySelector("#acta");

    // Mismos preparativos que generar_actaImagen (y se restauran al terminar)
    const ids = ["mitextHolder1","mitextHolder2","mitextHolder3","txtCodigoAutorizacion1","txtCodigoAutorizacion2","txtCodigoAutorizacion3"];
    const phs = ids.map(id => document.getElementById(id).placeholder);
    ids.forEach(id => document.getElementById(id).placeholder = "");
    const coment = document.getElementById('coment_tec'), impr = document.getElementById('cont_impresion');
    const textoComent = coment.value;
    impr.textContent = textoComent;
    coment.style.display = 'none'; impr.style.display = 'block';
    const inco = document.getElementById('txtInconveniente'), imprInco = document.getElementById('impresion_inco');
    imprInco.textContent = inco.value;
    inco.style.display = 'none'; imprInco.style.display = 'block';
    if (window.EquiposTabla) EquiposTabla.modoCaptura(true);

    const volverScroll = EquiposTabla.irAlOrigen();
    const promesa = html2canvas(objetivo, EquiposTabla.opcionesCaptura());

    // html2canvas ya clonó la página: se puede restaurar de inmediato
    if (window.EquiposTabla) EquiposTabla.modoCaptura(false);
    volverScroll();
    coment.value = textoComent; coment.style.display = 'block'; impr.style.display = 'none';
    inco.style.display = ''; imprInco.style.display = 'none';
    ids.forEach((id, i) => document.getElementById(id).placeholder = phs[i]);

    Swal.fire({ title: "Preparando imagen...", allowOutsideClick: false, showConfirmButton: false,
                didOpen: () => Swal.showLoading() });

    promesa.then(canvas => new Promise(res => canvas.toBlob(res, "image/png")))
    .then(blob => {
        const archivo = new File([blob], nombreArchivo, { type: "image/png" });
        const datos = { files: [archivo], title: "Acta " + sot, text: plantilla };

        const descargarYAbrir = () => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = nombreArchivo; a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            Swal.fire({ icon: "info", title: "Imagen descargada",
                        text: "La plantilla ya está en tu portapapeles. En WhatsApp adjunta la imagen desde tu galería.",
                        confirmButtonText: "Abrir WhatsApp", confirmButtonColor: "#25d366" })
                .then(r => { if (r.isConfirmed) window.open("https://wa.me/?text=" + encodeURIComponent(plantilla), "_blank"); });
        };

        if (!(navigator.canShare && navigator.canShare(datos))) { descargarYAbrir(); return; }

        Swal.close();
        return navigator.share(datos).catch(err => {
            if (err && err.name === "AbortError") return;           // el técnico canceló
            // Si el navegador exige un toque nuevo, se lo pedimos
            return Swal.fire({ icon: "success", title: "Imagen lista", confirmButtonText: "Compartir",
                               confirmButtonColor: "#25d366", showCancelButton: true, cancelButtonText: "Cancelar" })
                .then(r => { if (r.isConfirmed) return navigator.share(datos).catch(descargarYAbrir); });
        });
    })
    .catch(() => { Swal.close(); mostrarError("No se pudo generar la imagen del acta."); });
}

document.addEventListener("click", function (e) {
  if (!e.target.closest("#btnWhatsapp")) return;
  try {
    if (typeof btnCopiar === "undefined" || typeof validacionActa !== "function" || typeof html2canvas !== "function") {
      throw new Error("Faltan archivos del acta (index.js / canvasCapture). Actualiza la página con Ctrl+F5.");
    }
    compartirActaWhatsApp();
  } catch (err) {
    var m = "No se pudo compartir: " + (err && err.message ? err.message : err);
    if (typeof mostrarError === "function") mostrarError(m); else alert(m);
  }
});
