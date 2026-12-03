
// =====================================================
// UBICACIONES AUTOMÁTICAS POR CEDI
// =====================================================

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


// Autocompletar ubicación al seleccionar CEDI

document.getElementById("cedi").addEventListener("change", () => {

  const cedi = document.getElementById("cedi").value;

  document.getElementById("ubicacion").value =
    direcciones[cedi] || "";

});


// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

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


// Esperar a que las imágenes estén cargadas

async function esperarImagenes(elemento) {

  const imagenes = Array.from(elemento.querySelectorAll("img"));

  await Promise.all(imagenes.map(img => {

    if (img.complete && img.naturalWidth > 0) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {

      img.onload = resolve;

      img.onerror = () => reject(
        new Error("No se pudo cargar la imagen: " + img.src)
      );

    });

  }));

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

}


// =====================================================
// GENERAR FIRMA
// =====================================================

async function generarFirma() {

  const nombre = nombreInput("nombre").toUpperCase();
  const puesto = nombreInput("puesto");
  const ubicacion = nombreInput("ubicacion");
  const correo = nombreInput("correo");
  const telefono = nombreInput("telefono");
  const cedi = document.getElementById("cedi").value;

  // Validación de campos

  if (!nombre || !puesto || !ubicacion || !correo || !telefono || !cedi) {

    alert("⚠️ Por favor llena todos los campos antes de generar la firma.");

    return;
  }


  // Validación de correo

  if (!document.getElementById("correo").checkValidity()) {

    alert("⚠️ Ingresa un correo electrónico válido.");

    return;
  }


  // Generar estructura de la firma

  document.getElementById("preview").innerHTML = `

    <div class="signature" id="firma">

      <!-- PLANTILLA BASE VNA GROUP -->

      <img
        src="./base.png"
        class="firma-base"
        alt="Plantilla VNA"
      >

      <!-- NOMBRE -->

      <div class="firma-nombre">
        ${escaparHTML(nombre)}
      </div>

      <!-- PUESTO -->

      <div class="firma-puesto">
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


  // Comprobar que la plantilla se haya cargado

  try {

    await esperarImagenes(document.getElementById("firma"));

    console.log("✅ Firma generada correctamente.");

  } catch (error) {

    console.error("Error al cargar la plantilla:", error);

    alert("❌ No se pudo cargar base.png. Verifica que esté en la misma carpeta que index.html.");

    return;

  }

}


// =====================================================
// FUNCIÓN PARA CAPTURAR LA FIRMA
// =====================================================

async function capturarFirma() {

  const firma = document.getElementById("firma");

  if (!firma) {

    throw new Error("Primero debes generar la firma.");

  }

  // Esperar imágenes y fuentes

  await esperarImagenes(firma);

  // Capturar firma

  const canvas = await html2canvas(firma, {

    backgroundColor: null,
    scale: 3,
    useCORS: true,
    logging: false

  });

  return canvas;

}


// =====================================================
// DESCARGAR FIRMA
// =====================================================

async function descargarFirma() {

  try {

    const canvas = await capturarFirma();

    canvas.toBlob(blob => {

      if (!blob) {

        alert("No fue posible generar la imagen.");

        return;

      }

      const link = document.createElement("a");

      link.download = "firma.png";

      link.href = URL.createObjectURL(blob);

      link.click();

      setTimeout(() => {
        URL.revokeObjectURL(link.href);
      }, 1000);

    }, "image/png");

  } catch (error) {

    console.error("Error al descargar firma:", error);

    alert("❌ No fue posible descargar la firma.");

  }

}


// =====================================================
// MOSTRAR ENVÍO POR CORREO
// =====================================================

function mostrarEnvio() {

  if (!document.getElementById("firma")) {

    alert("Primero debes generar la firma.");

    return;

  }

  document.getElementById("emailSend").classList.remove("d-none");

}


// =====================================================
// ENVIAR FIRMA POR CORREO
// =====================================================

let envioEnProceso = false;

async function enviarCorreo() {

  if (envioEnProceso) return;


  const boton = document.getElementById("btnEnviar");

  const destino = nombreInput("correoDestino");

  const firma = document.getElementById("firma");


  // Validar firma

  if (!firma) {

    alert("Primero debes generar la firma.");

    return;

  }


  // Validar destino

  if (!destino) {

    alert("Ingresa el correo de destino.");

    return;

  }


  if (!document.getElementById("correoDestino").checkValidity()) {

    alert("Ingresa un correo electrónico válido.");

    return;

  }


  // Bloquear botón

  envioEnProceso = true;

  boton.disabled = true;

  boton.innerText = "Enviando...";


  try {

    // Capturar firma

    const canvas = await capturarFirma();

    const imgData = canvas.toDataURL("image/png");


    // Enviar a Google Apps Script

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


    if (!respuesta.ok) {

      throw new Error("Error en el envío.");

    }


    alert("✅ Firma enviada correctamente.");

    boton.innerText = "Enviado";


  } catch (error) {

    console.error("Error al enviar firma:", error);

    alert("❌ Error al enviar, intenta de nuevo.");

    boton.disabled = false;

    boton.innerText = "Enviar ahora";

    envioEnProceso = false;

  }

}
