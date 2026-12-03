
/* =====================================================
   UBICACIONES AUTOMÁTICAS POR CEDI
===================================================== */

const direcciones = {
  "CAMARONES": "CEDI Camarones",
  "CHALCO": "CEDI Chalco",
  "TULTEPEC": "CEDI Tultepec",
  "TOLUCA": "CEDI Toluca",
  "IRAPUATO": "CEDI Irapuato",
  "VILLAHERMOSA": "CEDI Villahermosa",
  "VERACRUZ": "CEDI Veracruz",
  "GUADALAJARA": "CEDI Guadalajara",
  "MÉRIDA": "CEDI Mérida"
};


// Autocompletar ubicación

document.getElementById("cedi").addEventListener("change", () => {

  const cedi = document.getElementById("cedi").value;

  document.getElementById("ubicacion").value =
    direcciones[cedi] || "";

});


/* =====================================================
   FUNCIONES AUXILIARES
===================================================== */

// Evitar problemas con caracteres HTML

function escaparHTML(texto) {

  return String(texto).replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caracter]);

}


// Obtener valores de los campos

function nombreInput(id) {

  return document.getElementById(id).value.trim() || "";

}


// Esperar al siguiente renderizado del navegador

function esperarRenderizado() {

  return new Promise(resolve => {

    requestAnimationFrame(() => {

      requestAnimationFrame(resolve);

    });

  });

}


/* =====================================================
   AJUSTAR AUTOMÁTICAMENTE EL NOMBRE
===================================================== */

function ajustarNombre(elemento) {

  // Tamaño original

  let tamano = 3;

  const minimo = 1.6;

  elemento.style.fontSize = tamano + "cqw";

  // Reducir únicamente si el nombre no cabe
  // en el espacio disponible.

  while (
    elemento.scrollHeight > elemento.clientHeight + 1 &&
    tamano > minimo
  ) {

    tamano = Math.max(minimo, tamano - 0.1);

    elemento.style.fontSize = tamano + "cqw";

  }

}


/* =====================================================
   AJUSTAR AUTOMÁTICAMENTE EL CORREO
===================================================== */

function ajustarCorreo(elemento) {

  let tamano = 1.5;

  const minimo = 0.85;

  elemento.style.fontSize = tamano + "cqw";

  // Reducir hasta que el correo quepa

  while (
    elemento.scrollWidth > elemento.clientWidth + 1 &&
    tamano > minimo
  ) {

    tamano = Math.max(minimo, tamano - 0.05);

    elemento.style.fontSize = tamano + "cqw";

  }

}


/* =====================================================
   GENERAR FIRMA
===================================================== */

async function generarFirma() {

  const nombre = nombreInput("nombre").toUpperCase();
  const puesto = nombreInput("puesto");
  const ubicacion = nombreInput("ubicacion");
  const correo = nombreInput("correo");
  const telefono = nombreInput("telefono");
  const cedi = document.getElementById("cedi").value;


  // VALIDAR CAMPOS

  if (!nombre || !puesto || !ubicacion || !correo || !telefono || !cedi) {

    alert("⚠️ Por favor llena todos los campos antes de generar la firma.");

    return;

  }


  // VALIDAR CORREO

  if (!document.getElementById("correo").checkValidity()) {

    alert("⚠️ Ingresa un correo electrónico válido.");

    return;

  }


  // DETECTAR PUESTOS LARGOS

  const clasePuesto = puesto.length > 22
    ? "puesto-largo"
    : "";


  // CONSTRUIR FIRMA

  document.getElementById("preview").innerHTML = `

    <div class="signature" id="firma">

      <!-- PLANTILLA BASE -->

      <img
        src="base.png"
        class="firma-base"
        alt=""
      >

      <!-- NOMBRE -->

      <div class="firma-nombre">
        ${escaparHTML(nombre)}
      </div>


      <!-- PUESTO -->

      <div class="firma-puesto ${clasePuesto}">
        ${escaparHTML(puesto)}
      </div>


      <!-- CORREO -->

      <div class="firma-dato firma-correo">
        ${escaparHTML(correo)}
      </div>


      <!-- EMPRESA -->

      <div class="firma-dato firma-empresa">
        Centros de Distribución
      </div>


      <!-- CEDI -->

      <div class="firma-dato firma-cedi">
        ${escaparHTML(ubicacion)}
      </div>


      <!-- TELÉFONO -->

      <div class="firma-dato firma-telefono">
        ${escaparHTML(telefono)}
      </div>

    </div>

  `;


  try {

    // ESPERAR A QUE CARGUEN LAS FUENTES

    if (document.fonts && document.fonts.ready) {

      await document.fonts.ready;

    }


    // ESPERAR AL RENDERIZADO

    await esperarRenderizado();


    // AJUSTAR NOMBRE

    const elementoNombre =
      document.querySelector(".firma-nombre");

    ajustarNombre(elementoNombre);


    // AJUSTAR CORREO

    const elementoCorreo =
      document.querySelector(".firma-correo");

    ajustarCorreo(elementoCorreo);


  } catch (error) {

    console.error("Error al ajustar la firma:", error);

  }

}


/* =====================================================
   ESPERAR IMÁGENES Y FUENTES
===================================================== */

async function prepararFirma(firma) {

  // Esperar fuentes

  if (document.fonts && document.fonts.ready) {

    await document.fonts.ready;

  }


  // Esperar imagen de plantilla

  const imagen = firma.querySelector(".firma-base");

  if (imagen && !imagen.complete) {

    await new Promise((resolve, reject) => {

      imagen.onload = resolve;

      imagen.onerror = reject;

    });

  }


  if (imagen && imagen.naturalWidth === 0) {

    throw new Error("No se pudo cargar base.png");

  }


  // Esperar renderizado

  await esperarRenderizado();

}


/* =====================================================
   DESCARGAR FIRMA
===================================================== */

async function descargarFirma() {

  const firma = document.getElementById("firma");

  if (!firma) {

    alert("Primero debes generar la firma.");

    return;

  }


  try {

    await prepararFirma(firma);


    const canvas = await html2canvas(firma, {

      backgroundColor: null,
      scale: 3,
      useCORS: true

    });


    canvas.toBlob(blob => {

      if (!blob) {

        alert("No fue posible generar la imagen.");

        return;

      }


      const link = document.createElement("a");

      link.download = "firma.png";

      const url = URL.createObjectURL(blob);

      link.href = url;

      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

    }, "image/png");


  } catch (error) {

    console.error("Error al descargar firma:", error);

    alert("No fue posible descargar la firma.");

  }

}


/* =====================================================
   MOSTRAR ENVÍO POR CORREO
===================================================== */

function mostrarEnvio() {

  if (!document.getElementById("firma")) {

    alert("Primero debes generar la firma.");

    return;

  }

  document.getElementById("emailSend").classList.remove("d-none");

}


/* =====================================================
   ENVIAR FIRMA POR CORREO
===================================================== */

let envioEnProceso = false;


async function enviarCorreo() {

  // EVITAR DOBLE ENVÍO

  if (envioEnProceso) return;


  const boton = document.getElementById("btnEnviar");

  const destino = nombreInput("correoDestino");

  const firma = document.getElementById("firma");


  // VALIDAR FIRMA

  if (!firma) {

    alert("Primero debes generar la firma.");

    return;

  }


  // VALIDAR DESTINATARIO

  if (!destino) {

    alert("Ingresa el correo de destino.");

    return;

  }


  // VALIDAR FORMATO

  if (!document.getElementById("correoDestino").checkValidity()) {

    alert("Ingresa un correo electrónico válido.");

    return;

  }


  // INICIAR ENVÍO

  envioEnProceso = true;

  boton.disabled = true;

  boton.innerText = "Enviando...";


  try {

    // PREPARAR FIRMA

    await prepararFirma(firma);


    // GENERAR IMAGEN

    const canvas = await html2canvas(firma, {

      scale: 3,
      backgroundColor: null,
      useCORS: true

    });


    const imgData = canvas.toDataURL("image/png");


    // ENVIAR A GOOGLE APPS SCRIPT

    const respuesta = await fetch(

      "https://script.google.com/macros/s/AKfycbyppQmOVH9j13tT5a0KifJqRMfvtb6EzrtCvcFHFBC4mryjnXF7LSQqIBxvp8ormz4mRQ/exec",

      {

        method: "POST",

        body: JSON.stringify({

          email: destino,

          firma: imgData

        })

      }

    );


    // COMPROBAR RESPUESTA HTTP

    if (!respuesta.ok) {

      throw new Error("Error en el envío.");

    }


    // ENVÍO EXITOSO

    alert("✅ Firma enviada correctamente.");

    boton.innerText = "Enviado";


  } catch (error) {

    console.error("Error al enviar firma:", error);

    alert("❌ Error al enviar, intenta nuevamente.");

    boton.disabled = false;

    boton.innerText = "Enviar ahora";

    envioEnProceso = false;

  }

}
