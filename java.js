// Lista de colores disponibles en Pintural
const listaColores = [
  "Blanco Puro",
  "Blanco Hueso / Marfil",
  "Gris Perla",
  "Gris Grafito",
  "Azul Cielo",
  "Azul Marino",
  "Verde Menta",
  "Verde Esmeralda",
  "Amarillo Crema",
  "Naranja Terracota",
  "Rojo Teja",
  "Negro Mate"
];

const telefonoPintural = "593994952187";

// Cargar carrito guardado si el cliente ya había elegido algo
let carritoPedidos = JSON.parse(localStorage.getItem("pintural_pedidos")) || [];

// 1. Para PINTURAS (pide color, guarda precio y suma al total)
window.abrirSelectorColor = function (nombreProducto, precio = 0) {
  let textoOpciones = `Selecciona el número del color para "${nombreProducto}":\n\n`;
  listaColores.forEach((color, indice) => {
    textoOpciones += `${indice + 1}. ${color}\n`;
  });
  textoOpciones += `\nEscribe el número (1-${listaColores.length}):`;

  const respuesta = prompt(textoOpciones, "1");
  if (respuesta === null) return;

  const numero = parseInt(respuesta.trim(), 10);
  let colorElegido = "";

  if (!isNaN(numero) && numero >= 1 && numero <= listaColores.length) {
    colorElegido = listaColores[numero - 1];
  } else if (respuesta.trim() !== "") {
    colorElegido = respuesta.trim();
  } else {
    alert("Por favor, selecciona un número válido de la lista.");
    return;
  }

  carritoPedidos.push({
    producto: nombreProducto,
    color: colorElegido,
    precio: parseFloat(precio) || 0
  });

  localStorage.setItem("pintural_pedidos", JSON.stringify(carritoPedidos));
  actualizarBarraPedido();
};

// 2. Para HERRAMIENTAS / ACCESORIOS (guarda precio y suma al total sin pedir color)
window.agregarProductoDirecto = function (nombreProducto, precio = 0) {
  carritoPedidos.push({
    producto: nombreProducto,
    color: null,
    precio: parseFloat(precio) || 0
  });

  localStorage.setItem("pintural_pedidos", JSON.stringify(carritoPedidos));
  actualizarBarraPedido();
};

// Vaciar los pedidos guardados
window.vaciarPedidos = function () {
  carritoPedidos = [];
  localStorage.removeItem("pintural_pedidos");
  actualizarBarraPedido();
};

// Crear o actualizar la barra flotante con el resumen y el TOTAL
function actualizarBarraPedido() {
  let barra = document.getElementById("barraPedidoFlotante");

  if (carritoPedidos.length === 0) {
    if (barra) barra.remove();
    return;
  }

  if (!barra) {
    barra = document.createElement("div");
    barra.id = "barraPedidoFlotante";
    barra.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background-color: #0f172a;
      color: #ffffff;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.25);
      z-index: 9999;
      max-width: 350px;
      width: 90%;
      font-family: 'Plus Jakarta Sans', sans-serif;
      border: 1px solid #334155;
    `;
    document.body.appendChild(barra);
  }

  let resumenHTML = "";
  let mensajeWhatsapp = "Hola Pintural, quiero finalizar mi pedido:\n\n";
  let totalGeneral = 0;

  carritoPedidos.forEach((item, i) => {
    const precioItem = parseFloat(item.precio) || 0;
    totalGeneral += precioItem;
    const precioFormateado = precioItem.toFixed(2);

    if (item.color) {
      resumenHTML += `<div style="font-size: 0.85rem; margin-bottom: 6px; color: #e2e8f0; display: flex; justify-content: space-between; gap: 8px;">
        <span>• <strong>${item.producto}</strong> (<span style="color: #38bdf8;">${item.color}</span>)</span>
        <span style="font-weight: 600; white-space: nowrap;">$${precioFormateado}</span>
      </div>`;
      mensajeWhatsapp += `${i + 1}. ${item.producto} (Color: ${item.color}) - $${precioFormateado}\n`;
    } else {
      resumenHTML += `<div style="font-size: 0.85rem; margin-bottom: 6px; color: #e2e8f0; display: flex; justify-content: space-between; gap: 8px;">
        <span>• <strong>${item.producto}</strong></span>
        <span style="font-weight: 600; white-space: nowrap;">$${precioFormateado}</span>
      </div>`;
      mensajeWhatsapp += `${i + 1}. ${item.producto} - $${precioFormateado}\n`;
    }
  });

  const totalFormateado = totalGeneral.toFixed(2);
  mensajeWhatsapp += `\n*Total estimado: $${totalFormateado}*`;

const dominioWa = "https://api." + "whatsapp.com";
const rutaWa = "/send?phone=593994952187&text=";
const urlWhatsapp = dominioWa + rutaWa + encodeURIComponent(mensajeWhatsapp);


  barra.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <strong style="font-size: 0.95rem; color: #38bdf8;">Tu Pedido (${carritoPedidos.length})</strong>
      <button onclick="vaciarPedidos()" style="background: none; border: none; color: #94a3b8; font-size: 0.8rem; cursor: pointer; text-decoration: underline;">Limpiar</button>
    </div>
    <div style="max-height: 140px; overflow-y: auto; margin-bottom: 12px; padding-right: 4px;">
      ${resumenHTML}
    </div>
    <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; margin-bottom: 12px; border-top: 1px solid #334155; font-size: 1rem;">
      <span style="color: #cbd5e1;">Total a pagar:</span>
      <strong style="font-size: 1.15rem; color: #4ade80;">$${totalFormateado}</strong>
    </div>
    <a href="${urlWhatsapp}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; background-color: #16a34a; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 0.9rem; padding: 10px 14px; border-radius: 8px;">
      Finalizar pedido por WhatsApp
    </a>
  `;
}

document.addEventListener("DOMContentLoaded", actualizarBarraPedido);
// =========================================
// FORMULARIO DE CONTÁCTENOS -> WHATSAPP
// =========================================
document.addEventListener("DOMContentLoaded", () => {
  const formContacto = document.getElementById("contactForm");

  if (formContacto) {
    formContacto.addEventListener("submit", function (e) {
      e.preventDefault(); // Evita que la página se recargue sola

      const nombre = document.getElementById("nombre").value.trim();
      const telefono = document.getElementById("telefono").value.trim();
      const correo = document.getElementById("correo").value.trim();
      const selectAsunto = document.getElementById("asunto");
      const asuntoTexto = selectAsunto.options[selectAsunto.selectedIndex].text;
      const mensaje = document.getElementById("mensaje").value.trim();

      let textoWhatsapp = `Hola Pintunal, les escribo desde el formulario web:\n\n`;
      textoWhatsapp += `*Nombre:* ${nombre}\n`;
      textoWhatsapp += `*Teléfono:* ${telefono}\n`;
      if (correo) {
        textoWhatsapp += `*Correo:* ${correo}\n`;
      }
      textoWhatsapp += `*Motivo:* ${asuntoTexto}\n`;
      textoWhatsapp += `*Mensaje:* ${mensaje}`;

      const dominioWa = "https://api." + "whatsapp.com";
      const rutaWa = "/send?phone=593994952187&text=";
      const urlFinal = dominioWa + rutaWa + encodeURIComponent(textoWhatsapp);

      window.open(urlFinal, "_blank", "noopener,noreferrer");
      formContacto.reset();
    });
  }
});
