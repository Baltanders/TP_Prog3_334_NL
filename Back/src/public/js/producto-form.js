// Alta y edición de productos (misma pantalla). Al guardar, vuelve al dashboard.
const form = document.getElementById("producto-form");
const mensajes = document.getElementById("mensajes");
const vistaPrevia = document.getElementById("vista-previa");
const idProducto = form.dataset.id; // vacío en el alta
const esEdicion = Boolean(idProducto);
const MAX_BYTES = 2 * 1024 * 1024;

// Vista previa de la imagen elegida.
form.elements.imagen.addEventListener("change", () => {
    const archivo = form.elements.imagen.files[0];
    if (!archivo) return;
    vistaPrevia.src = URL.createObjectURL(archivo);
    vistaPrevia.hidden = false;
});

function validar() {
    const errores = [];
    const nombre = form.elements.nombre.value.trim();
    const precio = Number(form.elements.precio.value);
    const imagen = form.elements.imagen.files[0];

    if (nombre.length < 2 || nombre.length > 100) errores.push("El nombre debe tener entre 2 y 100 caracteres");
    if (!form.elements.precio.value || !Number.isFinite(precio) || precio <= 0) errores.push("El precio debe ser un número mayor a 0");
    if (!form.elements.categoria.value) errores.push("Elegí una categoría");
    if (!esEdicion && !imagen) errores.push("Elegí una imagen");
    if (imagen && !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(imagen.type)) errores.push("La imagen tiene que ser JPG, PNG, WEBP o GIF");
    if (imagen && imagen.size > MAX_BYTES) errores.push("La imagen no puede pesar más de 2 MB");
    return errores;
}

form.addEventListener("submit", async event => {
    event.preventDefault();
    const errores = validar();
    if (errores.length) return mostrarMensaje(mensajes, "error", "Revisá el formulario", errores);

    const formData = new FormData(form);
    if (!form.elements.imagen.files[0]) formData.delete("imagen"); // en la edición, sin archivo queda la imagen actual

    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;

    try {
        // FormData manda el archivo: no hay que poner Content-Type, el navegador lo arma.
        const { ok, datos } = await pedir(esEdicion ? `${urlBase}/${idProducto}` : urlBase, {
            method: esEdicion ? "PUT" : "POST",
            body: formData
        });

        if (!ok) {
            mostrarMensaje(mensajes, "error", datos.message || "No se pudo guardar el producto", datos.errores);
            return;
        }
        location.href = `/dashboard/index?mensaje=${esEdicion ? "modificado" : "creado"}&id=${datos.payload.id}#producto-${datos.payload.id}`;
    } catch (error) {
        console.error("Error al guardar el producto:", error);
        mostrarMensaje(mensajes, "error", "No se pudo conectar con el servidor");
    } finally {
        boton.disabled = false;
    }
});
