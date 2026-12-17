// Pantalla de productos: dos categorías, paginación y agregar/quitar del carrito.
if (exigirNombre()) {
    iniciarPantalla("productos");
    iniciarProductos();
}

function iniciarProductos() {
    const contenedor = document.getElementById("contenedor-productos");
    const contCategorias = document.getElementById("categorias");
    const contPaginacion = document.getElementById("paginacion");

    // La categoría y la página viven en la URL (?categoria=...&page=...)
    // para que recargar o volver atrás deje al cliente donde estaba.
    const params = new URLSearchParams(window.location.search);
    let categoria = CONFIG.CATEGORIAS.some(c => c.id === params.get("categoria"))
        ? params.get("categoria")
        : CONFIG.CATEGORIAS[0].id;
    let pagina = Math.max(1, parseInt(params.get("page")) || 1);
    let productosPagina = [];

    function actualizarURL() {
        const url = new URL(window.location.href);
        url.searchParams.set("categoria", categoria);
        url.searchParams.set("page", pagina);
        history.replaceState(null, "", url);
    }

    function renderizarCategorias() {
        contCategorias.innerHTML = CONFIG.CATEGORIAS.map(c => `
            <button type="button" class="btn" role="tab" data-categoria="${esc(c.id)}"
                aria-selected="${c.id === categoria}">${esc(c.nombre)}</button>
        `).join("");
    }

    contCategorias.addEventListener("click", event => {
        const boton = event.target.closest("[data-categoria]");
        if (!boton || boton.dataset.categoria === categoria) return;
        categoria = boton.dataset.categoria;
        pagina = 1;
        renderizarCategorias();
        cargar();
    });

    function htmlAcciones(producto) {
        const cantidad = cantidadEnCarrito(producto.id);
        if (cantidad === 0) {
            return `<button type="button" class="btn btn-primario btn-chico" data-accion="sumar" data-id="${producto.id}">Agregar al carrito</button>`;
        }
        return `
            <div class="selector-cantidad">
                <button type="button" data-accion="restar" data-id="${producto.id}" aria-label="Restar uno">−</button>
                <span aria-label="Cantidad en el carrito">${cantidad}</span>
                <button type="button" data-accion="sumar" data-id="${producto.id}" aria-label="Sumar uno">+</button>
            </div>
            <button type="button" class="btn btn-chico btn-peligro" data-accion="quitar" data-id="${producto.id}">Quitar</button>
        `;
    }

    function renderizarProductos() {
        if (productosPagina.length === 0) {
            contenedor.innerHTML = `<p class="mensaje">No hay productos activos en esta categoría.</p>`;
            return;
        }

        contenedor.innerHTML = productosPagina.map(p => `
            <article class="card-producto">
                <img src="${esc(urlImagen(p.imagen))}" alt="${esc(p.nombre)}" loading="lazy" onerror="imagenFallback(this)">
                <div class="card-cuerpo">
                    <h3>${esc(p.nombre)}</h3>
                    <p class="card-datos">Código: ${esc(p.id)} · ${esc(nombreCategoria(p.categoria))}</p>
                    <p class="precio">${formatearPrecio(p.precio)}</p>
                    <a href="detalle.html?id=${encodeURIComponent(p.id)}">Ver detalle</a>
                    <div class="card-acciones" id="acciones-${p.id}">${htmlAcciones(p)}</div>
                </div>
            </article>
        `).join("");
    }

    // Un solo listener para todos los botones de las tarjetas.
    contenedor.addEventListener("click", event => {
        const boton = event.target.closest("[data-accion]");
        if (!boton) return;
        const id = Number(boton.dataset.id);
        const producto = productosPagina.find(p => p.id === id);
        if (!producto) return;

        if (boton.dataset.accion === "sumar") cambiarCantidad(producto, 1);
        if (boton.dataset.accion === "restar") cambiarCantidad(producto, -1);
        if (boton.dataset.accion === "quitar") quitarDelCarrito(id);

        // Solo se redibujan los botones de esa tarjeta.
        document.getElementById(`acciones-${id}`).innerHTML = htmlAcciones(producto);
    });

    function renderizarPaginacion(totalPaginas) {
        if (totalPaginas <= 1) {
            contPaginacion.innerHTML = "";
            return;
        }
        let html = `<button type="button" class="btn btn-chico" data-pagina="${pagina - 1}" ${pagina === 1 ? "disabled" : ""}>Anterior</button>`;
        for (let i = 1; i <= totalPaginas; i++) {
            html += `<button type="button" class="btn btn-chico" data-pagina="${i}" ${i === pagina ? 'aria-current="page"' : ""}>${i}</button>`;
        }
        html += `<button type="button" class="btn btn-chico" data-pagina="${pagina + 1}" ${pagina === totalPaginas ? "disabled" : ""}>Siguiente</button>`;
        contPaginacion.innerHTML = html;
    }

    contPaginacion.addEventListener("click", event => {
        const boton = event.target.closest("[data-pagina]");
        if (!boton || boton.disabled) return;
        pagina = Number(boton.dataset.pagina);
        cargar();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    async function cargar() {
        actualizarURL();
        contenedor.innerHTML = `<p class="mensaje">Cargando productos...</p>`;
        try {
            const datos = await obtenerProductos({ categoria, page: pagina });
            const totalPaginas = Math.max(1, Number(datos.pages) || 1);

            // Si la página pedida ya no existe (por ejemplo se desactivaron productos), va a la última.
            if (pagina > totalPaginas) {
                pagina = totalPaginas;
                return cargar();
            }

            productosPagina = (datos.payload || []).map(p => ({ ...p, id: Number(p.id) }));
            renderizarProductos();
            renderizarPaginacion(totalPaginas);
        } catch (error) {
            console.error("Error al cargar productos:", error);
            contenedor.innerHTML = `<p class="mensaje mensaje-error">No pudimos cargar los productos. ${esc(error.message)}</p>`;
            contPaginacion.innerHTML = "";
        }
    }

    renderizarCategorias();
    cargar();
}
