// Funciones compartidas por las pantallas del back office.
// La API está en el mismo servidor, así que alcanzan rutas relativas (y la cookie de sesión viaja sola).
const urlBase = "/api/products";

// Escapa texto antes de meterlo en innerHTML.
function esc(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Muestra un mensaje de éxito o error (con la lista de errores de validación del back, si vino).
function mostrarMensaje(contenedor, tipo, mensaje, errores = []) {
    const lista = errores && errores.length ? `<ul>${errores.map(e => `<li>${esc(e)}</li>`).join("")}</ul>` : "";
    contenedor.innerHTML = `<div class="mensaje mensaje-${tipo}"><p>${esc(mensaje)}</p>${lista}</div>`;
}

// Hace la petición y devuelve { ok, datos }. Si la sesión venció, vuelve al login.
async function pedir(url, opciones = {}) {
    const response = await fetch(url, opciones);
    if (response.status === 401) {
        alert("Tu sesión venció. Volvé a iniciar sesión.");
        location.href = "/login";
        return { ok: false, datos: {} };
    }
    const datos = await response.json().catch(() => ({}));
    return { ok: response.ok, datos };
}
