// Pantalla de carrito: cantidades, eliminar, total y confirmación de compra.
if (exigirNombre()) {
    iniciarPantalla("carrito");
    iniciarCarrito();
}

function iniciarCarrito() {
    const contenedor = document.getElementById("contenedor-carrito");
    let comprando = false;

    function renderizar() {
        const carrito = obtenerCarrito();

        if (carrito.length === 0) {
            contenedor.innerHTML = `
                <p class="mensaje">Tu carrito está vacío.</p>
                <p><a class="btn btn-primario" href="productos.html">Ver productos</a></p>
            `;
            return;
        }

        contenedor.innerHTML = `
            <ul class="lista-carrito">
                ${carrito.map(p => `
                    <li class="item-carrito">
                        <img src="${esc(urlImagen(p.imagen))}" alt="${esc(p.nombre)}" onerror="imagenFallback(this)">
                        <div>
                            <h3>${esc(p.nombre)}</h3>
                            <p>${formatearPrecio(p.precio)} c/u · ${esc(nombreCategoria(p.categoria))}</p>
                            <button type="button" class="btn-link" data-accion="quitar" data-id="${p.id}">Eliminar</button>
                        </div>
                        <div class="selector-cantidad">
                            <button type="button" data-accion="restar" data-id="${p.id}" aria-label="Restar uno de ${esc(p.nombre)}">−</button>
                            <span>${p.cantidad}</span>
                            <button type="button" data-accion="sumar" data-id="${p.id}" aria-label="Sumar uno de ${esc(p.nombre)}">+</button>
                        </div>
                        <p class="subtotal">${formatearPrecio(p.precio * p.cantidad)}</p>
                    </li>
                `).join("")}
            </ul>

            <div class="resumen">
                <p class="total">Total: ${formatearPrecio(totalCarrito(carrito))}</p>
                <div class="acciones">
                    <button type="button" class="btn btn-secundario" id="btn-vaciar">Vaciar carrito</button>
                    <a class="btn btn-secundario" href="productos.html">Seguir comprando</a>
                    <button type="button" class="btn btn-primario" id="btn-finalizar">Finalizar compra</button>
                </div>
            </div>
        `;
    }

    contenedor.addEventListener("click", async event => {
        const boton = event.target.closest("button");
        if (!boton) return;

        const carrito = obtenerCarrito();
        const id = Number(boton.dataset.id);
        const producto = carrito.find(p => p.id === id);

        if (boton.dataset.accion === "sumar" && producto) {
            cambiarCantidad(producto, 1);
        } else if (boton.dataset.accion === "restar" && producto) {
            // Restar la última unidad pregunta antes, para que no se borre sin querer.
            if (producto.cantidad === 1) {
                const ok = await confirmar(`¿Sacar "${producto.nombre}" del carrito?`, "Sacar");
                if (!ok) return;
            }
            cambiarCantidad(producto, -1);
        } else if (boton.dataset.accion === "quitar" && producto) {
            quitarDelCarrito(id);
        } else if (boton.id === "btn-vaciar") {
            const ok = await confirmar("¿Vaciar todo el carrito?", "Vaciar");
            if (!ok) return;
            guardarCarrito([]);
        } else if (boton.id === "btn-finalizar") {
            await finalizarCompra(boton);
            return;
        } else {
            return;
        }
        renderizar();
    });

    async function finalizarCompra(boton) {
        if (comprando) return;
        const carrito = obtenerCarrito();
        if (carrito.length === 0) return;

        const ok = await confirmar(
            `¿Confirmás la compra de ${unidadesCarrito(carrito)} producto(s) por ${formatearPrecio(totalCarrito(carrito))}?`,
            "Confirmar compra"
        );
        if (!ok) return;

        comprando = true;
        boton.disabled = true;
        boton.textContent = "Procesando...";

        try {
            const respuesta = await registrarVenta(obtenerNombre(), carrito);
            const venta = respuesta.payload || {};

            // El ticket se arma con lo que confirmó el servidor (id, total y fecha).
            localStorage.setItem(CLAVES.venta, JSON.stringify({
                id: venta.id,
                cliente: obtenerNombre(),
                fecha: venta.fecha || new Date().toISOString(),
                total: venta.total ?? totalCarrito(carrito),
                items: carrito
            }));
            localStorage.removeItem(CLAVES.carrito);
            window.location.href = "ticket.html";
        } catch (error) {
            console.error("Error al registrar la venta:", error);
            await avisar("No se pudo completar la compra", error.message || "Probá de nuevo en un momento.");
            comprando = false;
            boton.disabled = false;
            boton.textContent = "Finalizar compra";
        }
    }

    renderizar();
}
