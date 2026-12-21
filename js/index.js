

  var hoy = new Date()   /*fecha del día en hoy */
//    var dia = hoy.getDay();
//   var mes = hoy.getMonth()+1;
//   var year = hoy.getFullYear();
  var hora = hoy.getHours();
  var min = hoy.getMinutes();
  var sec = hoy.getSeconds();
  console.log(`${hora}:${min}`)








$(document).ready(function() {
 
});


// Campos a corregir (se resaltan igual que en la tabla 1.4)
var camposConError = [];
function resaltarErrores(els){
    limpiarResaltado();
    camposConError = [].concat(els).filter(Boolean);
    camposConError.forEach(function(el){
        el.classList.add("campo-err");
        var quitar = function(){ el.classList.remove("campo-err"); };
        el.addEventListener("input", quitar, { once: true });
        el.addEventListener("click", quitar, { once: true });
    });
}
function limpiarResaltado(){
    camposConError.forEach(function(el){ el.classList.remove("campo-err"); });
    camposConError = [];
}

// Mensaje de error unificado (mismo diseño que los errores de la tabla 1.4)
var ultimoError = { msg: "", t: 0 };
function mostrarError(mensaje){
    var ahora = Date.now();
    if (ultimoError.msg === mensaje && ahora - ultimoError.t < 600) return;   // evita mostrarlo dos veces
    ultimoError = { msg: mensaje, t: ahora };
    var primero = camposConError[0];
    var despues = function(){ setTimeout(enfocarPrimero, 80); };
    var enfocarPrimero = function(){
        if (!primero) return;
        primero.scrollIntoView({ block: "center", inline: "nearest" });
        if (primero.focus && /^(INPUT|TEXTAREA)$/.test(primero.tagName)) primero.focus({ preventScroll: true });
    };
    if (window.Swal) {
        Swal.fire({ icon: "error", title: "Revisa el acta", html: mensaje,
                    confirmButtonText: "Entendido", confirmButtonColor: "#ff7a00", returnFocus: false, scrollbarPadding: false, heightAuto: false }).then(despues);
    } else { alert(String(mensaje).replace(/<[^>]*>/g, "")); despues(); }
}
function alert_msg(mensaje){ mostrarError(mensaje); }

 

const btnCopiar = document.getElementById("btnCopiarPortapapeles"),
      plantillaWSP = document.getElementById("plantilla"),
      sotActa = document.getElementById("sot"),
      fechaActa = document.getElementById("txtFecha"),
      tecnicoActa = document.getElementById("txtNombreTecnico"),
      cintilloActa = document.getElementById("txtCintillo"),
      txtHoraInicio = document.getElementById("txtHoraInicio"),
      txtHoraTermino = document.getElementById("txtHoraTermino"),
      txtCliente = document.getElementById("razon_social"),



      codSolucionActa1 = document.getElementById("txtCodSolucion1"),
      codSolucionActa2 = document.getElementById("txtCodSolucion2"),
      codSolucionActa3 = document.getElementById("txtCodSolucion3"),
      codSolucionActa4 = document.getElementById("txtCodSolucion4"),
      snEquipoInstalado1 = document.getElementById("txtSnEquipoInstalado"),
      snEquipoRetirado = document.getElementById("txtSnEquipoRetirado"),
      radioHFC = document.getElementById("plataformaHfc"),
      radioFTTH = document.getElementById("plataformaFtth");


radioInstalacion = document.getElementById("servicioInsta");
radioPostVenta = document.getElementById("servicioPost"),
radioManto = document.getElementById("servicioManto"),
radioRetiroEquipos = document.getElementById("servicioRetiro");
radioMigracion = document.getElementById("servicioMigracion");

   const servicioRealizado  = document.querySelectorAll('input[name="servicioRealizado"]');

    txtCableCoaxialNegro = document.getElementById("txtCableCoaxialNegro"),
    txtCableCoaxialBlanco = document.getElementById("txtCableCoaxialBlanco"),
    txtCableTelefonico = document.getElementById("txtCableTelefonico"),
    txtCableUtp = document.getElementById("txtCableUtp"),
    txtCableIndor = document.getElementById("txtCableIndor"),
    txtRj11 = document.getElementById("txtRj11"),
    txtRj45 = document.getElementById("txtRj45"),
    txtConectorRg6 = document.getElementById("txtConectorRg6"),
    txtConectorOPT = document.getElementById("txtConectorOPT"),
    txtCableAPC = document.getElementById("txtCableAPC"),
    txtControlRemotoHFC = document.getElementById("txtControlRemotoHFC"),
    txtCableHDMI = document.getElementById("txtCableHDMI"),
    txtRosetaTelefonico = document.getElementById("txtRosetaTelefonico"),

    txtRosetaOPT = document.getElementById("txtRosetaOPT"),
    txtAnclajeP = document.getElementById("txtAnclajeP"),
    txtTelefono = document.getElementById("txtTelefono"),
    txtChapaQ = document.getElementById("txtChapaQ"),

    txtDivisor2v = document.getElementById("txtDivisor2v"),
    txtDivisor3v = document.getElementById("txtDivisor3v"),

    txtCintilloRojo = document.getElementById("txtCintilloRojo"),
    txtCintillosNegro = document.getElementById("txtCintillosNegro"),
    txtGrapasN8 = document.getElementById("txtGrapasN8"),
    txtGrapasN6 = document.getElementById("txtGrapasN6"),
    txtControlFTTH = document.getElementById("txtControlFTTH");

    txtCodSolucion1 = document.getElementById("txtCodSolucion1");
    txtCodSolucion2 = document.getElementById("txtCodSolucion2");
    txtDescripCodSolucion1 = document.getElementById("txtDescripCodSolucion1");
    txtDescripCodSolucion2 = document.getElementById("txtDescripCodSolucion2");

   const radiosDrop = document.querySelectorAll('input[name="drop"]');

    const radiosServicioRealizado= document.querySelectorAll('input[name="servicioRealizado"]');

    labelCableCoaxialNegro = document.getElementById("labelCableCoaxialNegro").textContent;
    labelCableCoaxialBlanco = document.getElementById("labelCableCoaxialBlanco").textContent;
    labelCableTelefonico = document.getElementById("labelCableTelefonico").textContent;
    labelCableUtp = document.getElementById("labelCableUtp").textContent;
    labelCableIndor = document.getElementById("labelCableIndor").textContent;
    labelRj11 = document.getElementById("labelRj11").textContent;
    labelRj45 = document.getElementById("labelRj45").textContent;
    labelConectorRg6 = document.getElementById("labelConectorRg6").textContent;
    labelConectorOPT = document.getElementById("labelConectorOPT").textContent;
    labelCableAPC = document.getElementById("labelCableAPC").textContent;
    labelControlRemotoHFC = document.getElementById("labelControlRemotoHFC").textContent;
    labelCableHDMI = document.getElementById("labelCableHDMI").textContent;
    labelRosetaTelefonico = document.getElementById("labelRosetaTelefonico").textContent;
    labelRosetaOPT = document.getElementById("labelRosetaOPT").textContent;
    labelAnclajeP = document.getElementById("labelAnclajeP").textContent;
    labelTelefono = document.getElementById("labelTelefono").textContent;

    labelChapaQ = document.getElementById("labelChapaQ").textContent;
    labelDivisor = document.getElementById("labelDivisor").textContent;
    
    labelTelefono = document.getElementById("labelTelefono").textContent;

    labelCintilloRojo = document.getElementById("labelCintilloRojo").textContent;
    labelCintillosNegro = document.getElementById("labelCintillosNegro").textContent;
    labelTelefono = document.getElementById("labelTelefono").textContent;

    labelGrapasN8 = document.getElementById("labelGrapasN8").textContent;
    labelGrapasN6 = document.getElementById("labelGrapasN6").textContent;
    labelControlFTTH = document.getElementById("labelControlFTTH").textContent;


    labelCodigoAutorizacion1 =document.getElementById("mitextHolder1");
    labelCodigoAutorizacion2 =document.getElementById("mitextHolder2");
    labelCodigoAutorizacion3 =document.getElementById("mitextHolder3");

    txtCodigoAutorizacion1 =document.getElementById("txtCodigoAutorizacion1");
    txtCodigoAutorizacion2 =document.getElementById("txtCodigoAutorizacion2");
    txtCodigoAutorizacion3 =document.getElementById("txtCodigoAutorizacion3");



    txtObservacionesTecnico =document.getElementById("coment_tec");
    txtInconveniente =document.getElementById("txtInconveniente");
    cont_impresion =document.getElementById("cont_impresion");


// Horas en formato 24 h con 2 dígitos (ej. 05:00).
// Hora Salida = hora actual. Hora Inicio = Salida menos lo que dura el servicio:
//   Instalación / Migración -> 2 h;  Post venta / Mantenimiento / Retiro de equipos -> 1 h
function dosDigitos(n){ return (n < 10 ? "0" : "") + n; }
function formatoHora(fecha){ return dosDigitos(fecha.getHours()) + ":" + dosDigitos(fecha.getMinutes()); }
function horasDelServicio(){
    var sel = document.querySelector('input[name="servicioRealizado"]:checked');
    var v = sel ? sel.value : "";
    return (v === "post" || v === "manto" || v === "retiroEQ") ? 1 : 2;   // sin marcar: 2 h, como antes
}
function calcularHoraInicio(){
    // parte de la Hora Salida escrita (si es válida); si no, de la hora actual
    var m = /^(\d{1,2}):(\d{2})$/.exec(txtHoraTermino.value.trim());
    var salida = new Date(hoy.getTime());
    if (m) salida.setHours(Number(m[1]), Number(m[2]), 0, 0);
    var inicio = new Date(salida.getTime() - horasDelServicio() * 3600000);   // cruza medianoche bien (00:30 - 1h = 23:30)
    txtHoraInicio.value = formatoHora(inicio);
}
txtHoraTermino.value = formatoHora(hoy);
calcularHoraInicio();
// al marcar o desmarcar el Servicio Realizado se recalcula la Hora Inicio
document.querySelectorAll('input[name="servicioRealizado"]').forEach(function(r){
    r.addEventListener("click", function(){ setTimeout(calcularHoraInicio, 0); });
});
// si escriben la hora sin el 0 (5:00), se completa al salir del campo (05:00)
[txtHoraInicio, txtHoraTermino].forEach(function(c){
    c.addEventListener("blur", function(){
        var m = /^(\d{1,2}):(\d{2})$/.exec(c.value.trim());
        if (m && Number(m[1]) < 24 && Number(m[2]) < 60) c.value = dosDigitos(Number(m[1])) + ":" + m[2];
    });
});


const loadingText = document.querySelector(".loading");

const progress = document.querySelector(".progress");

let dots ="", progressWidth = 0;


      
btnCopiar.addEventListener("click", e=>{

    resultado  =validacionActa();

    if(resultado ==false){
        return false;
    }







if(radioInstalacion.checked || radioPostVenta.checked || radioManto.checked || radioRetiroEquipos.checked || radioMigracion.checked){

    
   
                        // Tabla 1.4 (equipos I / R): el texto lo arma tabla-equipos.js
                        const eqPlantilla = EquiposTabla.paraPlantilla();
                        var textoSeriesInstalados = eqPlantilla.instalados.join('\n');
                        var textoSeriesRetirados = eqPlantilla.retirados.join('\n');


                            let contadorMat = 0;
                            let arrayFerreteria = [];
                        if (txtCableCoaxialNegro.value.trim() !== "") { 
                            arrayFerreteria.push( "✔ " + txtCableCoaxialNegro.value + "m "+  labelCableCoaxialNegro.trimStart().trimEnd()); 
            contadorMat++
                            }
                        if (txtCableCoaxialBlanco.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableCoaxialBlanco.value + "m "+  labelCableCoaxialBlanco.trimStart().trimEnd());
            contadorMat++
                            }
                    
                        if (txtCableTelefonico.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableTelefonico.value + "m "+ labelCableTelefonico.trimStart().trimEnd());
            contadorMat++
                        }
                    
                        if (txtCableUtp.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableUtp.value + "m "+labelCableUtp.trimStart().trimEnd());
            contadorMat++
                        }

                        if (txtCableIndor.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableIndor.value + "m "+labelCableIndor.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtRj11.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtRj11.value + " "+labelRj11.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtRj45.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtRj45.value + " "+labelRj45.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtConectorRg6.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtConectorRg6.value + " "+labelConectorRg6.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtConectorOPT.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtConectorOPT.value + " "+labelConectorOPT.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtCableAPC.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableAPC.value + " "+labelCableAPC.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtControlRemotoHFC.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtControlRemotoHFC.value + " "+labelControlRemotoHFC.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtCableHDMI.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCableHDMI.value + " "+labelCableHDMI.trimStart().trimEnd());
            contadorMat++
                        }

                        if (txtRosetaOPT.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtRosetaOPT.value + " "+labelRosetaOPT.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtAnclajeP.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtAnclajeP.value + " "+labelAnclajeP.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtTelefono.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtTelefono.value + " "+labelTelefono.trimStart().trimEnd());
            contadorMat++
                        }
                        if (txtChapaQ.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtChapaQ.value + " "+labelChapaQ.trimStart().trimEnd());
            contadorMat++
                        }

                        if (txtDivisor2v.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtDivisor2v.value + " "+labelDivisor.trimStart().trimEnd()+ " 2v ") ;
            contadorMat++
                        }
                        if (txtDivisor3v.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtDivisor3v.value + " "+labelDivisor.trimStart().trimEnd()+ " 3v ") ;
                            contadorMat++ 
                        }


                        if (txtCintilloRojo.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCintilloRojo.value + " "+labelCintilloRojo.trimStart().trimEnd());
                            contadorMat++
                        }
                        if (txtCintillosNegro.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtCintillosNegro.value + " "+labelCintillosNegro.trimStart().trimEnd());
                            contadorMat++
                        }
                        if (txtGrapasN8.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtGrapasN8.value + " "+labelGrapasN8.trimStart().trimEnd());
                            contadorMat++
                        }
                        if (txtGrapasN6.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtGrapasN6.value + " "+labelGrapasN6.trimStart().trimEnd());
                            contadorMat++
                        }
                        if (txtControlFTTH.value.trim() !== "") {
                            arrayFerreteria.push( "✔ " + txtControlFTTH.value + " "+labelControlFTTH.trimStart().trimEnd());
                            contadorMat++
                        }

                        // Otros materiales (1.3): nombre escrito por el técnico + cantidad
                        [["txtMatOtro1","txtMatOtro1Cant"],["txtMatOtro2","txtMatOtro2Cant"]].forEach(function(par){
                            var nom = document.getElementById(par[0]).value.trim();
                            var can = document.getElementById(par[1]).value.trim();
                            if (nom !== "" && can !== "") {
                                arrayFerreteria.push( "✔ " + can + " " + nom );
                                contadorMat++
                            }
                        });

                        let radioDropSeleccionado  = '';
                        radiosDrop.forEach(radio => {
                            if (radio.checked) {
                                radioDropSeleccionado = radio.value;
                            }
                        });

                        if (radioDropSeleccionado.trim() !== "") {
                            arrayFerreteria.push( "✔ 1 Drop de " + radioDropSeleccionado);
                            contadorMat++
                        }



                        let radioServicioRealizado  = '';
                        servicioRealizado.forEach(radio => {
                            if (radio.checked) {
                                radioServicioRealizado = radio.value;
                            }
                        });

                        // console.log(radioServicioRealizado)



                        let arrayCodSol = [];
                        if (radioServicioRealizado.trim() == "manto") {

                            if (txtCodSolucion1.value.trim() !== "" ||txtCodSolucion2.value.trim() !== "") { 
                                // codSol =txtCodSolucion1.value
                                if (txtCodSolucion1.value.trim() !== "") {
                                        arrayCodSol.push( "✔  " + txtCodSolucion1.value );
                                }
                                if (txtCodSolucion2.value.trim() !== "") {
                                        arrayCodSol.push( "✔  " + txtCodSolucion2.value );
                                }
                                    var textoCodSol =arrayCodSol.join('\n')
                                    textoCodSol.replaceAll(',','');
                                    console.log(textoCodSol);
                            }
                        }



                    
                var textoArrayFerreteria =arrayFerreteria.join('\n')
                textoArrayFerreteria.replaceAll(',','');

            if(contadorMat > 0){
                console.log(textoArrayFerreteria);
            }else{
                console.log('no hay mat')
            }

          

            let arrayCodAutorizacion = [];
            let contadorCodAutorizacion =0;
            if (txtCodigoAutorizacion1.value.trim() !== "") { 
                arrayCodAutorizacion.push("✔️  *"+ labelCodigoAutorizacion1.value +"* : "  + txtCodigoAutorizacion1.value);
                contadorCodAutorizacion++;
            }
            if (txtCodigoAutorizacion2.value.trim() !== "") { 
                arrayCodAutorizacion.push("✔️  *"+ labelCodigoAutorizacion2.value +"* : "  + txtCodigoAutorizacion2.value);
                contadorCodAutorizacion++;
            }
            if (txtCodigoAutorizacion3.value.trim() !== "") { 
                arrayCodAutorizacion.push("✔️  *"+ labelCodigoAutorizacion3.value +"* : "  + txtCodigoAutorizacion3.value);
                contadorCodAutorizacion++;
            }
                var textoarrayCodAutorizacion =arrayCodAutorizacion.join('\n')
                textoarrayCodAutorizacion.replaceAll(',','');

        

//   if (inputBox.value.trim() == "") { 
//                       resaltarErrores(inputBox);
//             return false
//         }




            let arrayPlantilla = [];

            if (sotActa.value.trim() !== "") { 
                arrayPlantilla.push("📌​  *Sot* : "  + sotActa.value);
                var codClienteActa = document.getElementById("txtCodCliente");
                if (codClienteActa && codClienteActa.value.trim() !== "") {
                    arrayPlantilla.push("👤  *Cod. Cliente* : "  + codClienteActa.value.trim());
                }
            }else{
                
              mesajeToastError("Digite el Nº SOT");
               alert_msg("Digite el Nº SOT")
            
                 return false;
            }

            if (fechaActa.value.trim() !== "") { 
                arrayPlantilla.push("📅​  *Fecha* : "  + fechaActa.value);
            }


            let radioServivioSeleccionado  = '';
            radiosServicioRealizado.forEach(radio => {
                if (radio.checked) {
                    radioServivioSeleccionado = radio.value;
                }
            });

            if(radioServivioSeleccionado == "insta"){
                        arrayPlantilla.push("🛠️  *Tipo Actividad* : Instalación");
            }else if(radioServivioSeleccionado == "post"){
                        arrayPlantilla.push("🛠️  *Tipo Actividad* : Post Venta");
            }else if(radioServivioSeleccionado == "manto"){
                        arrayPlantilla.push("🛠️  *Tipo Actividad* : Mantenimiento");
            }
            else if(radioServivioSeleccionado == "retiroEQ"){
                        arrayPlantilla.push("🛠️  *Tipo Actividad* : Retiro Equipos");
            } else if(radioServivioSeleccionado == "migracion"){
                        arrayPlantilla.push("🛠️  *Tipo Actividad* : Migración");
            }

            // console.log(radioServivioSeleccionado + "jojojojjojojojo");


            if (tecnicoActa.value.trim() !== "") { 
                    const nombreArray = tecnicoActa.value.split(" ");
                const mostrarNombre = nombreArray.slice(0, 2).join(" ");
                    arrayPlantilla.push("👷  *Técnico* : "  + mostrarNombre +  '\n');

            }



            if (cintilloActa.value.trim() !== "") { 
                arrayPlantilla.push("🔖​ *Nº Cintillo* : "  + cintilloActa.value +  '\n' );
            }

            

            // let arrayCodSol = [];
             if (radioServicioRealizado.trim() == "manto") {

                            // if (txtCodSolucion1.value.trim() !== "" ||txtCodSolucion2.value.trim() !== "") { 
                            //    arrayPlantilla.push("💡​ *Cod. solución* : " +  '\n' + textoCodSol+  '\n' );
                            // }
            // 
              if (textoCodSol.trim() !== "") { 
                arrayPlantilla.push("💡​ *Cod. solución* : " +  '\n' + textoCodSol+  '\n' );
                }
            }else{ 
                        // mensajeToastError("Por lo menos digite 1 código de solucióness");
                        // return false;
            }


          










            if (textoSeriesInstalados.trim() !== "") { 
                arrayPlantilla.push("📦 *EQ Instalados* : "  +  '\n');
                arrayPlantilla.push(textoSeriesInstalados+  '\n');
            }

            if (textoSeriesRetirados.trim() !== "") { 
                arrayPlantilla.push("🔁 *EQ Retirados* : "  +  '\n');
                arrayPlantilla.push(textoSeriesRetirados+  '\n');
            }

            if (textoArrayFerreteria.trim() !== "") { 
                arrayPlantilla.push("🧰  *Materiales* : "  +  '\n');
                arrayPlantilla.push(textoArrayFerreteria+  '\n');
            }


            if(contadorCodAutorizacion > 0){
            console.log(textoarrayCodAutorizacion);
                arrayPlantilla.push("🔑  *Código Autorizacion* : "  +  '\n');
                arrayPlantilla.push(textoarrayCodAutorizacion+  '\n');
            }else{
                console.log('no hay mat')
            }



            // 3.1 (solo mantenimiento/reclamo): va justo antes de Observaciones
            if (radioServicioRealizado.trim() == "manto" && txtInconveniente && txtInconveniente.value.trim() !== "") {
                arrayPlantilla.push("⁉️ *¿Cómo se encontró el servicio?* : "  +  '\n');
                arrayPlantilla.push('_'+txtInconveniente.value.trim()+'_'+ '\n');
            }

             if (txtObservacionesTecnico.value.trim() !== "") {
                arrayPlantilla.push("⚠️ *Observaciónes* : "  +  '\n');
                arrayPlantilla.push('_'+txtObservacionesTecnico.value+'_'+ '\n');
                // alert(txtObservacionesTecnico.value);
                // arrayPlantilla.push(textoArrayFerreteria+  '\n');
            }

            




                //  arrayPlantilla.replaceAll(',','');
                //  arrayPlantilla.replaceAll(',','');
            var textoArrayPlantilla =arrayPlantilla.join('\n')
            window.ultimaPlantilla = textoArrayPlantilla; // la usa el botón Compartir
            console.log(arrayPlantilla)
            
                    try { 
                        
                        let  texto  = navigator.clipboard.writeText( 
                            textoArrayPlantilla
                                
                            )
                            if (!window.plantillaSilenciosa) mensajeExito("Plantilla en Portapapeles.");
                    } catch (error) {
                    mostrarError("Hubo un error intente Nuevamente. TryCatch");
                    } finally {
                    // Se ejecuta siempre
                    console.log("Proceso finalizado.");
                    }



           

    }else{
        mensajeToastError("Seleccione Servicio Realizado.");
         alert_msg("Seleccione Servicio Realizado.")
    }






 






})


function validacionActa(){
     limpiarResaltado();

     // Las validaciones siguen el orden del formulario, de arriba hacia abajo
     function fallo(els, msg){
         resaltarErrores(els);
         mensajeToastError(msg);
         alert_msg(msg);
         return false;
     }

     let radioServicioRealizado = '';
     servicioRealizado.forEach(radio => {
         if (radio.checked && radio.type === "radio") { radioServicioRealizado = radio.value; }
     });
     radioServicioRealizado = radioServicioRealizado.trim();

     // 1) SOT
     if (sotActa.value.trim() == "") return fallo(sotActa, "Digite el nº SOT ");
     if (!/^\d{8}$/.test(sotActa.value.trim())) return fallo(sotActa, "El nº SOT debe tener 8 dígitos ");

     // 2) Nº Cintillo: obligatorio en Instalación y Migración
     if ((radioServicioRealizado == "insta" || radioServicioRealizado == "migracion") && cintilloActa.value.trim() == "") {
         return fallo(cintilloActa, "Digite el nº Cintillo (obligatorio en Instalación y Migración) ");
     }

     // 3) Cliente
     if (txtCliente.value.trim() == "") return fallo(txtCliente, "Digite nombre del Cliente ");

     // 3b) Cod. Cliente (obligatorio)
     var codCliente = document.getElementById("txtCodCliente");
     if (codCliente && codCliente.value.trim() == "") return fallo(codCliente, "Es obligatorio el campo <b>Cod. Cliente</b>. Ayudarás a identificar servicios realizados recientemente a este cliente en la contrata <b>(GARANTÍAS)</b>.");

     // 4) 1.1 Plataforma
     if (!document.querySelector('input[name="plataforma"]:checked')) {
         return fallo(document.querySelector(".plataforma"), "Seleccione la Plataforma (1.1) ");
     }

     // 5) 1.2 Servicio realizado
     if (radioServicioRealizado == "") {
         return fallo(document.querySelector(".servicio_realizado"), "Seleccione Servicio Realizado. ");
     }

     // 5.1) 1.3 Otros materiales: nombre y cantidad van juntos
     var otros = [["txtMatOtro1","txtMatOtro1Cant"],["txtMatOtro2","txtMatOtro2Cant"]];
     for (var k = 0; k < otros.length; k++) {
         var eNom = document.getElementById(otros[k][0]), eCan = document.getElementById(otros[k][1]);
         if (eNom.value.trim() !== "" && eCan.value.trim() === "") return fallo(eCan, "Digite la cantidad del material \"" + eNom.value.trim() + "\" (1.3) ");
         if (eNom.value.trim() === "" && eCan.value.trim() !== "") return fallo(eNom, "Digite el nombre del material (1.3) ");
     }

     // 6) 1.4 Tabla de equipos I / R (tabla-equipos.js)
     if (window.EquiposTabla && EquiposTabla.validar() === false) {
         return false;
     }

     // 7) 3.2 Mantenimiento: al menos un Cod. de Solución
     if (radioServicioRealizado == "manto" &&
         txtCodSolucion1.value.trim() === "" && txtCodSolucion2.value.trim() === "") {
         return fallo([txtCodSolucion1, txtCodSolucion2], "Seleccione al menos un Cod. de Solución (3.2) ");
     }

     // 8) Técnico (firma, al final del acta)
     if (inputBox.value.trim() == "") return fallo(inputBox, "Digite nombre del Tecnico ");
}





 document.querySelectorAll('input[type="text"], input[type="email"], textarea').forEach(input => {
  input.addEventListener('blur', function() {
    this.value = this.value.trim();
  });
});
 
// TODO: FIN BOTON COPIAR A PORTAPAPELES

const radios = document.querySelectorAll('input[type="radio"]');

radios.forEach(radio => {
  radio.dataset.wasChecked = radio.checked;
  
  radio.addEventListener('click', function() {
    if (this.dataset.wasChecked === 'true') {
      this.checked = false;
      this.dataset.wasChecked = 'false';
    } else {
      radios.forEach(r => r.dataset.wasChecked = 'false');
      this.checked = true;
      this.dataset.wasChecked = 'true';
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const inputs = document.querySelectorAll("input[type='text'], input[type='search']");

  const inputsSinEspacio = document.querySelectorAll("input[type='text'], input[type='search'], input[type='textarea']");

  inputs.forEach(input => {
    input.addEventListener("input", (e) => {
      e.target.value = e.target.value.toUpperCase();
        

    });
  });

  inputsSinEspacio.forEach(input => {
    input.addEventListener("input", (e) => {
      e.value = e.value.trim();
    });
  });
});

const fecha = new Date();

$("#txtFecha").val(fecha.toLocaleDateString());

  $(".btnFotoActa").click(function(){



   




    console.log("Generar imagen del acta");
    let  sot = $("#sot").val();
    generar_actaImagen(sot);
    let  texto = $("#razon_social").val();
    navigator.clipboard.writeText(texto);
    console.log('Contenido copiado al portapapeles');
  
   });


   function generar_actaImagen(sot){

 




resultado  =validacionActa();


          








    if(resultado ==false){
        return false;
    }

          $objetivo = document.querySelector("#acta");
          $contenedorCanvas = document.querySelector("#contenedor_img_acta"); // En dónde ponemos el elemento canvas
    
   document.getElementById("mitextHolder1").placeholder = "";
   document.getElementById("mitextHolder2").placeholder = "";
   document.getElementById("mitextHolder3").placeholder = "";

   txtCodigoAutorizacion1.placeholder = "";
   txtCodigoAutorizacion2.placeholder = "";
   txtCodigoAutorizacion3.placeholder = "";

  const textoComentTecnico = document.getElementById('coment_tec').value;
  document.getElementById('cont_impresion').textContent = textoComentTecnico;
  // 3.1 Inconveniente: mismo cambio textarea -> texto para la imagen
  const textoInco = document.getElementById('txtInconveniente').value;
  document.getElementById('impresion_inco').textContent = textoInco;
  document.getElementById('txtInconveniente').style.display = 'none';
  document.getElementById('impresion_inco').style.display = 'block';

  document.getElementById('coment_tec').style.display = 'none';
   document.getElementById('cont_impresion').style.display = 'block';

   if (window.EquiposTabla) EquiposTabla.modoCaptura(true);
   var volverScroll = window.EquiposTabla ? EquiposTabla.irAlOrigen() : function(){};
          html2canvas($objetivo, window.EquiposTabla ? EquiposTabla.opcionesCaptura() : { scale: 2, backgroundColor: "#fff"           }).then(canvas => {
                  // Cuando se resuelva la promesa traerá el canvas
                  $contenedorCanvas.appendChild(canvas); // Lo agregamos como hijo del div
                  let enlace = document.createElement('a');
                  //  window.devicePixelRatio();
                  var aleatorio = Math.random()
                      // return false;
                  enlace.download = sot +"."+"png"
                  // Convertir la imagen a Base64
                  enlace.href = canvas.toDataURL("image/png");
                  // Hacer click en él
                  enlace.click();
            });


    if (window.EquiposTabla) EquiposTabla.modoCaptura(false);
    volverScroll();
    document.getElementById('coment_tec').value = textoComentTecnico;
//   document.getElementById('cont_impresion').textContent = textoComentTecnico;

  document.getElementById('coment_tec').style.display = 'block';
   document.getElementById('cont_impresion').style.display = 'none';
  document.getElementById('txtInconveniente').style.display = '';
  document.getElementById('impresion_inco').style.display = 'none';




    }


// TODO: Caja busqueda nombre y dni tecnico ::::::::::::::::::::::::

const tecnicos = [
    {
        nombre: "ANGEL EDINSON BENITO MORA 00000000",
        dni: "23569863" ,
    },{
        nombre: "APARICIO MENESES ANTHONY WALTER 00000000",
        dni: "" ,
    },{
        nombre: "ARAPA BERNEDO RAUL ROSSEL 00000000",
        dni: "23569863" ,
    },{
        nombre: "VALERIO ALVAREZ HUAMANI 71461339",    
        dni: "71461339" ,
    },{
        nombre: "FLORES FLORES JULIO ALBERTO 00000000",    
        dni: "23569863" ,
    },{
        nombre: "GARCIA SARCA CRISTIAN IVAN 00000000",    
        dni: "23569863" ,
    },{
        nombre: "ILLANES CHAMBI JHON RONALD 00000000",    
        dni: "23569863" ,
    },{
        nombre: "MAMANI LOPEZ JULIO ELIAS 00000000",    
        dni: "23569863" ,
    },{
        nombre: "OLLACHICA BAUTISTA ROSBERT ALCIDES 00000000",    
        dni: "23569863" ,
    },{
        nombre: "SALOMON VALDEZ PACOHUANACO 46835582",    
        dni: "46835582" ,
    },{
        nombre: "TENUCO CALDERON ROY DARIO 00000000",    
        dni: "23569863" ,
    },{
        nombre: "TICONA AQUIMA JONATHAN DIEG 00000000",    
        dni: "23569863" ,
    },{
        nombre: "TITO GUERRA VICTOR MANUEL 00000000",    
        dni: "23569863" ,
    },{
        nombre: "TORRES HUAMANI YERON 00000000",    
        dni: "23569863" ,
    }
    ,{
        nombre: "VARGAYA QUISPE GENNODY YOEL 00000000",    
        dni: "23569863" ,
    },{
        nombre: "VICTOR JHONY SAIRE QUISPE 00000000",    
        dni: "23569863" ,
    },{
        nombre: "JHON MENDOZA LOA 74763435",    
        dni: "74763435" ,
    },{
        nombre: "EDELSON PAUCCAR AÑO 60651726",    
        dni: "60651726" ,
    }
];

const nombres = tecnicos.map(tecnico => tecnico.nombre);

const resultsBox = document.querySelector(".result-box");
const inputBox = document.getElementById("txtNombreTecnico");
const inputBoxDNI = document.getElementById("txtDniTecnico");


inputBox.onkeyup = function() {
    let result = [];
    let input = inputBox.value;

    if(input.length) {
        result = nombres.filter(
            
                (keyword)=>{
                            return keyword.toLowerCase().includes(input.toLowerCase());
                        }
        );
        console.log(result);
    }
    display(result);
    if(!result.length) {
        resultsBox.innerHTML = "";
    }
} 


function display(result) {
     
        const content = result.map((list)=>{
             
            return "<li onclick=selectedInputNombres(this)>" + list.trim() + "</li>";
        });
        resultsBox.innerHTML = "<ul>" + content.join('') + "</ul>";
}

function selectedInputNombres(list){
    inputBox.value = list.innerHTML;
    nombresDni = inputBox.value;
    let dni = nombresDni.slice(nombresDni.length- 8, nombresDni.length);
    let nombresCompletos =  nombresDni.slice(0, nombresDni.length-8)


    // console.log(removeTags(''));;


    inputBox.value = nombresCompletos;
    inputBoxDNI.value = dni; 
    resultsBox.innerHTML = "";

}

// TODO: FILTRO codigo de solucuion:::::::::::::::::::::::::::::::::::::::::


const arrayCodigosSolucion = [
    "Control Remoto no funciona EQ01",
    "Cambio de EXTENSOR WIFI - MESH EQ02",
    "EMTA por Cambio de tecnología / Fidelización EQ04",
    "ONT/EMTA - Problemas con el equipo EQ05",
    "ONT/EMTA - Problemas con el equipo + Cambio de Acometida EQ06",
    "ONT/EMTA - Problemas con el equipo + cambio de Cable interno EQ07",
    "STB problema del equipo + Cambio de Acometida EQ08",
    "STB problema del equipo EQ09",
    "STB problema del equipo + cambio de Cable interno EQ10",
    "TELEFONO problema del equipo EQ11",
    "ONT/EMTA - Problemas con el equipo - NEGOCIO + IP FIJA EQ12",
    "EMTA Cambio por tecnología / Fidelización - NEGOCIO + IP FIJA EQ13",
    "Cambio de Equipo -Tormenta Eléctrica EQ14",
    "SWITCH problemas del equipo EQ18",
    "",
    "MANIPULACION CLIENTE - Televisor /Control Remoto/Android TV desprogramados  AB01",
    "MANIPULACION CLIENTE - Cliente desconfiguró equipo ONT/EMTA AB02",
    "MANIPULACION CLIENTE - Cliente modificó red interna AB03",
    "MANIPULACION CLIENTE - Comparte señal a otras personas/ varias PCs conectadas (Cabina) AB04",
    "MANIPULACION CLIENTE - Equipo telefónico desconfigurado o mal conectado AB05",
    "MANIPULACION CLIENTE - Equipos desconectados o problemas con las tomas eléctricas AB06",
    "PROB. CLIENTE - No cuenta con minutos para llamar AB07",
    "PROB. CLIENTE - Problemas con Equipos propiedad del cliente AB08",
    "PROB. CLIENTE - Reinstalacion por incendio, remodelacion o construccion AB09",
     "PROB. CLIENTE - Equipo telefonico averiado por el cliente AB10",
      "PROB. CLIENTE - Control remoto sin pilas o agotadas AB11",
    "",
    "Configuracion Avanzada (3 a Más Equipos) FI02",
    "Configuración de Puertos EMTA/ ONT FI03",
    "Problema de cobertura WIFI FI06",
    "Pruebas de servicios integrales FI07",
    "Reinicio manual de ONT/EMTA FI08",
    "Instalación/Configuración - Extensor WIFI - MESH FI09",
    "Reactivacion de servicios Internet y/o telefonia FI10",
    "Envio de comandos/reactivacion de servicios-TV FI11",
    "Configuracion Wifi equipos Claro FI12",
    "Configuracion Wifi equipos cliente FI13",
    "Explicación de uso del servicio FI15",
    "",
    "CONMUTACION - Llamadas no se concretan a ciertos números determinados DE01",
    "CONMUTACION - Operadora indica que numero no existe (llamada entrante). DE02",
    "CONMUTACION - Problemas con SVA (Central Virtual, hunting, etc) DE03",
    "DERIVADO PEXT - Degradación del servicio DE04",
    "DERIVADO PEXT - Sin Servicio / Averia Masiva DE05",
    "DERIVADO PEXT - Niveles RF Altos / Bajos DE06",
    "DERIVADO PEXT - Intermitencia / Pérdida de paquetes DE07",
    "DERIVADO PEXT - Mala Señal DE08",
    "Derivado a segundo nivel DE09",
    "",
    "Conector mar preparado IN01",
    "INSPECCION TECNICA (Verificación de servicio contratado) IN02",
    "Mala distribucion de equipos y/o cables o reutilizacion de cableado existente IN03",
    "",
    "Cambio o reposición de cables Patch RCA/HDMI/UTP/JUMPER OPTICO PC01",
    "Cambio de acometida PC02",
    "Cambio de acometida + Cambio de cables internos PC03",
    "Cambio de cables internos (Coaxial, Telefónico, UTP) PC04",
    "Cambio de Fuente equipo terminal PC05",
    "Conector óptico sucio PC06",
    "Conectores flojos PC07",
    "Reacomodo de acometida PC08",
    "Roseta telefonica averiada PC09",
    "Roseta OPTICA averiada PC10",
    "Reacomodo Acometida - Autoinstalación PC12",
    "Conectores y/o divisores sulfatados PC13",
    "Cambio de cables internos telefónico PC16",
    "Reposición de cable UTP PC17",
    "Cambio conector optico PC18",
    "Cambio de conector RJ45 PC20",
    "Cambio de conector RJ11 PC21",
    "",
    "Cliente esta Ausente MO01",
    "Cliente dará de baja el servicio MO02",
    "Cliente informa Servicio conforme-visita técnica MO03",
    "No Hay facilidades tecnicas MO04",
    "",
    "Acometida desconectada  del TAP/FAT TE10",
    "Acometida cortada  TE11",
];


/* Lista filtrable para "COD" de 3.2 (misma lógica y estilo que "Nombre Mat." de 1.5) */
(function () {
  "use strict";
  // "Descripción CODIGO" -> { cod, desc }
  var OPCIONES = arrayCodigosSolucion
    .map(function (t) { return t.trim().replace(/\s+/g, " "); })
    .filter(Boolean)
    .map(function (t) {
      var m = t.match(/^(.*)\s+(\S+)$/);
      var o = m ? { cod: m[2], desc: m[1], txt: m[2] + " — " + m[1] } : { cod: t, desc: "", txt: t };
      o.grupo = o.cod.replace(/[^A-Za-z].*$/, "").toUpperCase();
      return o;
    });
  var menu, actual = null, items = [], activo = -1;
  function norm(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function descDe(i) { var td = i.closest("td"), sig = td && td.nextElementSibling; return sig ? sig.querySelector("input") : null; }

  function pintar() {
    var q = norm(actual.value.trim());
    items = OPCIONES.filter(function (o) { return norm(o.txt).indexOf(q) !== -1; });
    menu.innerHTML = "";
    if (!items.length) {
      var v = document.createElement("li"); v.className = "eq-vacio";
      v.textContent = "Sin coincidencias: se guardará lo que escribas"; menu.appendChild(v);
    }
    items.forEach(function (o, idx) {
      var li = document.createElement("li"), p = q ? norm(o.txt).indexOf(q) : -1;
      var fin = p >= 0 ? p + q.length : -1, nc = o.desc ? o.cod.length : 0;
      // cortes: fin del código (negrita) y la coincidencia (resaltado)
      var cortes = [0, o.txt.length, nc];
      if (p >= 0) cortes.push(p, fin);
      cortes = cortes.filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (x, y) { return x - y; });
      for (var k = 0; k < cortes.length - 1; k++) {
        var ini = cortes[k], t = o.txt.slice(ini, cortes[k + 1]);
        if (!t) continue;
        var nodo = document.createTextNode(t);
        if (p >= 0 && ini >= p && ini < fin) { var m = document.createElement("mark"); m.appendChild(nodo); nodo = m; }
        if (ini < nc) { var b = document.createElement("b"); b.appendChild(nodo); nodo = b; }
        li.appendChild(nodo);
      }
      // color por grupo (EQ, PC, TE, FI…) y separación al cambiar de grupo
      li.className = "sol-g sol-" + o.grupo;
      if (idx > 0 && items[idx - 1].grupo !== o.grupo) li.classList.add("sol-nuevo");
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
    // ancho de toda la fila (COD + ACCIONES) para que se lea la descripción
    var r = actual.getBoundingClientRect(), fila = (actual.closest("tr") || actual).getBoundingClientRect();
    var vv = window.visualViewport, top = vv ? vv.offsetTop : 0, alto = vv ? vv.height : window.innerHeight;
    var abajo = top + alto - r.bottom - 8, arriba = r.top - top - 8;
    var w = Math.min(Math.max(fila.width, 260), window.innerWidth - 8);
    menu.style.width = w + "px";
    menu.style.left = Math.max(4, Math.min(r.left, window.innerWidth - w - 4)) + "px";
    var up = abajo < 170 && arriba > abajo;
    menu.style.maxHeight = Math.max(110, Math.min(260, up ? arriba : abajo)) + "px";
    menu.style.top = up ? Math.max(top + 4, r.top - menu.offsetHeight - 2) + "px" : (r.bottom + 2) + "px";
  }
  function abrir(i) { actual = i; menu.hidden = false; pintar(); }
  function cerrar() { menu.hidden = true; actual = null; }
  function elegir(o) {
    var i = actual, d = descDe(i);
    i.value = o.cod;
    if (d) { d.value = o.desc; d.dispatchEvent(new Event("input", { bubbles: true })); }
    cerrar();
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.blur();
  }

  function iniciar() {
    menu = document.getElementById("solMenu");
    var campos = document.querySelectorAll(".cod_solucion input.input_codigo");
    if (!menu || !campos.length) return;
    Array.prototype.forEach.call(campos, function (c) {
      c.setAttribute("autocomplete", "off");
      c.addEventListener("focus", function () { abrir(c); });
      c.addEventListener("click", function () { abrir(c); });
      c.addEventListener("input", function () { if (document.activeElement === c) abrir(c); });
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

// --------


function mensajeToastError(mensaje){
    // Antes mostraba un toast; ahora usa el mismo mensaje de error (evita mostrar dos avisos)
    mostrarError(mensaje);
    return mensaje
}


function mensajeExito(mensaje){
        Swal.fire({
                position: "center",
                icon: "success",
                title: mensaje,
                showConfirmButton: false,
                timer: 1500
        });
        return mensaje;
}


// SOT: solo números y máximo 8 dígitos
(function () {
    var sot = document.getElementById("sot");
    if (!sot) return;
    sot.addEventListener("input", function () {
        var limpio = sot.value.replace(/\D/g, "").slice(0, 8);
        if (sot.value !== limpio) sot.value = limpio;
    });
})();
