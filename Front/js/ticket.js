// Pantalla de ticket: muestra la compra, permite bajarla en PDF y salir.
iniciarPantalla("ticket");
iniciarTicket();

function iniciarTicket() {
    const contenedor = document.getElementById("contenedor-ticket");
    const venta = obtenerUltimaVenta();

    if (!venta || !Array.isArray(venta.items)) {
        contenedor.innerHTML = `
            <p class="mensaje">No hay ninguna compra para mostrar.</p>
            <p><a class="btn btn-primario" href="index.html">Empezar una compra</a></p>
        `;
        return;
    }

    contenedor.innerHTML = `
        <article class="ticket tarjeta" id="ticket">
            <div class="ticket-encabezado">
                <img src="img/logo.svg" alt="Logo" class="logo">
                <h2>${esc(CONFIG.EMPRESA)}</h2>
                <p>${esc(CONFIG.APP_NOMBRE)} · Ticket ${venta.id ? "N.º " + esc(venta.id) : ""}</p>
                <p><strong>Cliente:</strong> ${esc(venta.cliente)}<br>
                   <strong>Fecha:</strong> ${esc(formatearFecha(venta.fecha))}</p>
            </div>
            <table>
                <thead>
                    <tr><th>Producto</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Subtotal</th></tr>
                </thead>
                <tbody>
                    ${venta.items.map(p => `
                        <tr>
                            <td>${esc(p.nombre)}</td>
                            <td class="num">${p.cantidad}</td>
                            <td class="num">${formatearPrecio(p.precio)}</td>
                            <td class="num">${formatearPrecio(p.precio * p.cantidad)}</td>
                        </tr>
                    `).join("")}
                </tbody>
                <tfoot>
                    <tr><td colspan="3">Total</td><td class="num">${formatearPrecio(venta.total)}</td></tr>
                </tfoot>
            </table>
            <p style="text-align:center">¡Gracias por tu compra, ${esc(venta.cliente)}!</p>
            <div class="acciones">
                <button type="button" class="btn btn-secundario" id="btn-pdf">Descargar PDF</button>
                <button type="button" class="btn btn-primario" id="btn-salir-ticket">Salir</button>
            </div>
        </article>
    `;

    document.getElementById("btn-pdf").addEventListener("click", () => descargarPDF(venta));

    // Después del ticket va a la encuesta (requisito de final).
    // El carrito ya se vació al comprar; el nombre se borra al terminar la encuesta.
    document.getElementById("btn-salir-ticket").addEventListener("click", () => {
        window.location.href = "encuesta.html";
    });
}

function descargarPDF(venta) {
    if (!window.jspdf) {
        avisar("No se pudo generar el PDF", "No cargó la librería jsPDF. Revisá la conexión a internet.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const izq = 20;
    const der = 190;
    let y = 22;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(CONFIG.EMPRESA, 105, y, { align: "center" });
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`${CONFIG.APP_NOMBRE}${venta.id ? " - Ticket N.º " + venta.id : ""}`, 105, y, { align: "center" });
    y += 10;
    doc.text(`Cliente: ${venta.cliente}`, izq, y);
    y += 6;
    doc.text(`Fecha: ${formatearFecha(venta.fecha)}`, izq, y);
    y += 8;
    doc.line(izq, y, der, y);
    y += 7;

    doc.setFont("helvetica", "bold");
    doc.text("Producto", izq, y);
    doc.text("Cant.", 125, y, { align: "right" });
    doc.text("Precio", 155, y, { align: "right" });
    doc.text("Subtotal", der, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 7;

    venta.items.forEach(p => {
        const lineas = doc.splitTextToSize(p.nombre, 85);
        if (y + lineas.length * 6 > 275) {
            doc.addPage();
            y = 20;
        }
        doc.text(lineas, izq, y);
        doc.text(String(p.cantidad), 125, y, { align: "right" });
        doc.text(formatearPrecio(p.precio), 155, y, { align: "right" });
        doc.text(formatearPrecio(p.precio * p.cantidad), der, y, { align: "right" });
        y += lineas.length * 6 + 1;
    });

    y += 2;
    doc.line(izq, y, der, y);
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Total", izq, y);
    doc.text(formatearPrecio(venta.total), der, y, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Programación III - ${CONFIG.ALUMNOS.join(" y ")}`, 105, 285, { align: "center" });

    const fecha = new Date(venta.fecha).toISOString().slice(0, 10);
    doc.save(`ticket-${venta.id || "compra"}-${fecha}.pdf`);
}
