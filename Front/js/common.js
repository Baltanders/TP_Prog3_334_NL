// Funciones compartidas por todas las pantallas del cliente.
// Orden de carga en cada HTML: config.js, mock.js, common.js y el JS de la pantalla.

/* ==================== Utilidades ==================== */

// Escapa texto antes de meterlo en innerHTML (los datos vienen de la BD).
function esc(texto) {
    return String(texto ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

const formateadorPrecio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
function formatearPrecio(valor) {
    return formateadorPrecio.format(Number(valor) || 0);
}

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString("es-AR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    });
}

function nombreCategoria(id) {
    const cat = CONFIG.CATEGORIAS.find(c => c.id === id);
    return cat ? cat.nombre : id;
}

// Arma la URL de la imagen de un producto.
// El back puede devolver "/uploads/foto.jpg", "uploads/foto.jpg" o una URL completa.
function urlImagen(imagen) {
    if (!imagen) return "img/productos/sin-imagen.svg";
    if (/^(https?:|data:)/.test(imagen)) return imagen;
    if (CONFIG.USAR_MOCK) return imagen;
    return `${CONFIG.API_URL}/${imagen.replace(/^\//, "")}`;
}

// Si la imagen no carga, muestra una genérica.
function imagenFallback(img) {
    img.onerror = null;
    img.src = "img/productos/sin-imagen.svg";
}

/* ==================== Estado (localStorage) ==================== */

const CLAVES = {
    nombre: "cliente_nombre",
    carrito: "carrito",
    venta: "ultima_venta",
    tema: "tema"
};

function obtenerNombre() {
    return localStorage.getItem(CLAVES.nombre) || "";
}

function guardarNombre(nombre) {
    localStorage.setItem(CLAVES.nombre, nombre.trim());
}

function obtenerCarrito() {
    try {
        const carrito = JSON.parse(localStorage.getItem(CLAVES.carrito));
        return Array.isArray(carrito) ? carrito : [];
    } catch {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVES.carrito, JSON.stringify(carrito));
    actualizarContadorCarrito();
}

function cantidadEnCarrito(id) {
    const item = obtenerCarrito().find(p => p.id === id);
    return item ? item.cantidad : 0;
}

// Suma (o resta, con delta negativo) unidades de un producto.
// Si la cantidad llega a 0, el producto sale del carrito.
function cambiarCantidad(producto, delta) {
    const carrito = obtenerCarrito();
    const item = carrito.find(p => p.id === producto.id);

    if (item) {
        item.cantidad += delta;
    } else if (delta > 0) {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            categoria: producto.categoria,
            imagen: producto.imagen,
            cantidad: delta
        });
    }

    guardarCarrito(carrito.filter(p => p.cantidad > 0));
}

function quitarDelCarrito(id) {
    guardarCarrito(obtenerCarrito().filter(p => p.id !== id));
}

function totalCarrito(carrito = obtenerCarrito()) {
    return carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
}

function unidadesCarrito(carrito = obtenerCarrito()) {
    return carrito.reduce((acc, p) => acc + p.cantidad, 0);
}

function obtenerUltimaVenta() {
    try {
        return JSON.parse(localStorage.getItem(CLAVES.venta));
    } catch {
        return null;
    }
}

// Vuelve a empezar el autoservicio desde cero (no toca el tema elegido).
function reiniciarAutoservicio() {
    localStorage.removeItem(CLAVES.nombre);
    localStorage.removeItem(CLAVES.carrito);
    localStorage.removeItem(CLAVES.venta);
    window.location.href = "index.html";
}

// Las pantallas de compra necesitan que el cliente haya ingresado su nombre.
function exigirNombre() {
    if (!obtenerNombre()) {
        window.location.replace("index.html");
        return false;
    }
    return true;
}

/* ==================== Tema claro / oscuro ==================== */

function alternarTema() {
    const nuevo = document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro";
    document.documentElement.dataset.tema = nuevo;
    localStorage.setItem(CLAVES.tema, nuevo);
    actualizarBotonTema();
}

function actualizarBotonTema() {
    const boton = document.getElementById("btn-tema");
    if (!boton) return;
    const oscuro = document.documentElement.dataset.tema === "oscuro";
    boton.textContent = oscuro ? "☀️ Claro" : "🌙 Oscuro";
    boton.setAttribute("aria-label", oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
}

/* ==================== Header y footer ==================== */

// Qué links muestra la barra según la pantalla en la que se está.
const NAV_POR_PANTALLA = {
    bienvenida: [],
    productos: ["productos", "carrito", "salir"],
    detalle: ["productos", "carrito", "salir"],
    carrito: ["productos", "carrito", "salir"],
    ticket: [],
    encuesta: []
};

function renderizarHeader(pantalla) {
    const header = document.getElementById("header");
    if (!header) return;

    const links = NAV_POR_PANTALLA[pantalla] || [];
    const nombre = obtenerNombre();

    const items = links.map(link => {
        if (link === "productos") {
            return `<li><a href="productos.html" class="${pantalla === "productos" ? "activo" : ""}">Productos</a></li>`;
        }
        if (link === "carrito") {
            return `<li><a href="carrito.html" class="${pantalla === "carrito" ? "activo" : ""}">
                Carrito <span id="contador-carrito" class="contador">0</span></a></li>`;
        }
        if (link === "salir") {
            return `<li><button type="button" id="btn-salir" class="btn-link">Salir</button></li>`;
        }
        return "";
    }).join("");

    header.innerHTML = `
        <div class="header-marca">
            <img src="img/logo.svg" alt="Logo de ${esc(CONFIG.APP_NOMBRE)}" class="logo">
            <div>
                <span class="app-nombre">${esc(CONFIG.APP_NOMBRE)}</span>
                <span class="app-alumnos">${CONFIG.ALUMNOS.map(esc).join(" y ")}</span>
            </div>
        </div>
        <button type="button" class="btn-menu" id="btn-menu" aria-expanded="false" aria-controls="nav-principal">☰</button>
        <nav id="nav-principal" class="nav">
            <ul>
                ${items}
                <li><a href="${CONFIG.API_URL}/login" class="btn-admin">Admin</a></li>
                <li><button type="button" id="btn-tema" class="btn-tema"></button></li>
            </ul>
        </nav>
        ${nombre && links.length ? `<p class="saludo">Hola, ${esc(nombre)}</p>` : ""}
    `;

    document.getElementById("btn-tema").addEventListener("click", alternarTema);
    actualizarBotonTema();

    const btnMenu = document.getElementById("btn-menu");
    btnMenu.addEventListener("click", () => {
        const abierto = header.classList.toggle("menu-abierto");
        btnMenu.setAttribute("aria-expanded", String(abierto));
    });

    const btnSalir = document.getElementById("btn-salir");
    if (btnSalir) {
        btnSalir.addEventListener("click", async () => {
            const ok = await confirmar(
                "¿Querés salir? Se va a vaciar el carrito y vas a volver al inicio.",
                "Salir"
            );
            if (ok) reiniciarAutoservicio();
        });
    }

    actualizarContadorCarrito();
}

function renderizarFooter() {
    const footer = document.getElementById("footer");
    if (!footer) return;
    footer.innerHTML = `
        <p>${esc(CONFIG.EMPRESA)} · ${esc(CONFIG.APP_NOMBRE)}</p>
        <p>Programación III · ${CONFIG.ALUMNOS.map(esc).join(" y ")}</p>
    `;
}

function actualizarContadorCarrito() {
    const contador = document.getElementById("contador-carrito");
    if (contador) contador.textContent = unidadesCarrito();
}

/* ==================== Modales (<dialog>) ==================== */

function crearModal(html) {
    const dialog = document.createElement("dialog");
    dialog.className = "modal";
    dialog.innerHTML = html;
    document.body.appendChild(dialog);
    dialog.addEventListener("close", () => dialog.remove());
    dialog.showModal();
    return dialog;
}

// Devuelve una promesa que resuelve true si el usuario confirma.
function confirmar(mensaje, textoOk = "Confirmar") {
    return new Promise(resolve => {
        const dialog = crearModal(`
            <p class="modal-texto">${esc(mensaje)}</p>
            <div class="modal-acciones">
                <button type="button" class="btn btn-secundario" data-respuesta="no">Cancelar</button>
                <button type="button" class="btn btn-primario" data-respuesta="si">${esc(textoOk)}</button>
            </div>
        `);
        let respuesta = false;
        dialog.querySelectorAll("[data-respuesta]").forEach(boton => {
            boton.addEventListener("click", () => {
                respuesta = boton.dataset.respuesta === "si";
                dialog.close();
            });
        });
        dialog.addEventListener("close", () => resolve(respuesta));
    });
}

// Modal informativo con un solo botón.
function avisar(titulo, mensaje, textoOk = "Aceptar") {
    return new Promise(resolve => {
        const dialog = crearModal(`
            <h2 class="modal-titulo">${esc(titulo)}</h2>
            <p class="modal-texto">${esc(mensaje)}</p>
            <div class="modal-acciones">
                <button type="button" class="btn btn-primario">${esc(textoOk)}</button>
            </div>
        `);
        dialog.querySelector("button").addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", () => resolve());
    });
}

/* ==================== API ==================== */

async function pedirJSON(url, opciones) {
    const respuesta = await fetch(url, opciones);
    let datos = {};
    try {
        datos = await respuesta.json();
    } catch {
        // respuesta sin JSON
    }
    if (!respuesta.ok) {
        const error = new Error(datos.message || `Error ${respuesta.status}`);
        error.status = respuesta.status;
        throw error;
    }
    return datos;
}

// GET /api/products?categoria=...&page=...&limit=...
// Respuesta esperada: { total, page, pages, payload: [productos activos] }
async function obtenerProductos({ categoria, page = 1, limit = CONFIG.PRODUCTOS_POR_PAGINA }) {
    if (CONFIG.USAR_MOCK) {
        const activos = PRODUCTOS_MOCK.filter(p => p.activo && (!categoria || p.categoria === categoria));
        const pages = Math.max(1, Math.ceil(activos.length / limit));
        return {
            total: activos.length,
            page,
            pages,
            payload: activos.slice((page - 1) * limit, page * limit)
        };
    }

    const params = new URLSearchParams({ page, limit });
    if (categoria) params.set("categoria", categoria);
    return pedirJSON(`${CONFIG.API_URL}/api/products?${params}`);
}

// GET /api/products/:id  -> { payload: producto }
async function obtenerProducto(id) {
    if (CONFIG.USAR_MOCK) {
        const producto = PRODUCTOS_MOCK.find(p => p.id === id && p.activo);
        if (!producto) {
            const error = new Error(`No se encontró el producto ${id}`);
            error.status = 404;
            throw error;
        }
        return { payload: producto };
    }
    return pedirJSON(`${CONFIG.API_URL}/api/products/${id}`);
}

// POST /api/sales  body: { cliente, items: [{ id, cantidad }] }
// Respuesta esperada: { payload: { id, total, fecha } }
async function registrarVenta(cliente, carrito) {
    const items = carrito.map(p => ({ id: p.id, cantidad: p.cantidad }));

    if (CONFIG.USAR_MOCK) {
        return { payload: { id: Date.now() % 100000, total: totalCarrito(carrito), fecha: new Date().toISOString() } };
    }

    return pedirJSON(`${CONFIG.API_URL}/api/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cliente, items })
    });
}

// POST /api/surveys  (multipart/form-data, la imagen va en el campo "imagen")
async function enviarEncuesta(formData) {
    if (CONFIG.USAR_MOCK) {
        return { message: "Encuesta guardada (mock)" };
    }
    return pedirJSON(`${CONFIG.API_URL}/api/surveys`, {
        method: "POST",
        body: formData
    });
}

/* ==================== Arranque común ==================== */

function iniciarPantalla(pantalla) {
    renderizarHeader(pantalla);
    renderizarFooter();
}
