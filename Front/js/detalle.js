// Pantalla de detalle: toma el id desde la URL (detalle.html?id=5).
if (exigirNombre()) {
    iniciarPantalla("detalle");
    iniciarDetalle();
}

async function iniciarDetalle() {
    const contenedor = document.getElementById("contenedor-detalle");
    const idTexto = new URLSearchParams(window.location.search).get("id");

    if (!/^\d+$/.test(idTexto || "") || Number(idTexto) === 0) {
        contenedor.innerHTML = `<p class="mensaje mensaje-error">El producto pedido no es válido.</p>`;
        return;
    }

    const id = Number(idTexto);
    contenedor.innerHTML = `<p class="mensaje">Cargando producto...</p>`;

    let producto;
    try {
        const datos = await obtenerProducto(id);
        producto = { ...datos.payload, id: Number(datos.payload.id) };
    } catch (error) {
        const texto = error.status === 404 ? "Ese producto no existe o no está disponible." : error.message;
        contenedor.innerHTML = `<p class="mensaje mensaje-error">${esc(texto)}</p>`;
        return;
    }

    // El link de volver lleva a la categoría del producto.
    document.getElementById("link-volver").href = `productos.html?categoria=${encodeURIComponent(producto.categoria)}`;
    document.title = `${producto.nombre} | ${CONFIG.APP_NOMBRE}`;

    function renderizar() {
        const cantidad = cantidadEnCarrito(producto.id);
        contenedor.innerHTML = `
            <article class="detalle">
                <img src="${esc(urlImagen(producto.imagen))}" alt="${esc(producto.nombre)}" onerror="imagenFallback(this)">
                <div>
                    <h1>${esc(producto.nombre)}</h1>
                    <p class="precio">${formatearPrecio(producto.precio)}</p>
                    <dl>
                        <dt>Código</dt><dd>${esc(producto.id)}</dd>
                        <dt>Categoría</dt><dd>${esc(nombreCategoria(producto.categoria))}</dd>
                        ${producto.descripcion ? `<dt>Descripción</dt><dd>${esc(producto.descripcion)}</dd>` : ""}
                        <dt>En tu carrito</dt><dd>${cantidad} ${cantidad === 1 ? "unidad" : "unidades"}</dd>
                    </dl>
                    <div class="acciones">
                        ${cantidad === 0
                            ? `<button type="button" class="btn btn-primario" data-accion="sumar">Agregar al carrito</button>`
                            : `<div class="selector-cantidad">
                                   <button type="button" data-accion="restar" aria-label="Restar uno">−</button>
                                   <span>${cantidad}</span>
                                   <button type="button" data-accion="sumar" aria-label="Sumar uno">+</button>
                               </div>
                               <button type="button" class="btn btn-peligro" data-accion="quitar">Quitar</button>
                               <a class="btn btn-primario" href="carrito.html">Ir al carrito</a>`}
                    </div>
                </div>
            </article>
        `;
    }

    contenedor.addEventListener("click", event => {
        const boton = event.target.closest("[data-accion]");
        if (!boton) return;
        if (boton.dataset.accion === "sumar") cambiarCantidad(producto, 1);
        if (boton.dataset.accion === "restar") cambiarCantidad(producto, -1);
        if (boton.dataset.accion === "quitar") quitarDelCarrito(producto.id);
        renderizar();
    });

    renderizar();
}
