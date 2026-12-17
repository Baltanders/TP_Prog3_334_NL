// Dashboard: eliminar (baja lógica) y activar productos, con modal de confirmación.
const modal = document.getElementById("modal-estado");
const modalTitulo = document.getElementById("modal-titulo");
const modalTexto = document.getElementById("modal-texto");
const btnConfirmar = document.getElementById("modal-confirmar");
const mensajes = document.getElementById("mensajes");
let pendiente = null; // { id, activo, boton }

document.querySelectorAll('[data-accion="estado"]').forEach(boton => {
    boton.addEventListener("click", () => abrirModal(boton));
});

function abrirModal(boton) {
    const activo = boton.dataset.activo === "true";
    const nombre = boton.dataset.nombre;
    pendiente = { id: Number(boton.dataset.id), activar: !activo, boton };

    modalTitulo.textContent = activo ? "¿Eliminar este producto?" : "¿Activar este producto?";
    modalTexto.textContent = activo
        ? `"${nombre}" pasa a inactivo y deja de verse en el autoservicio. Lo podés volver a activar cuando quieras.`
        : `"${nombre}" vuelve a estar activo y se ve otra vez en el autoservicio.`;
    btnConfirmar.textContent = activo ? "Sí, eliminar" : "Sí, activar";
    btnConfirmar.classList.toggle("boton-peligro", activo);
    modal.showModal();
}

document.getElementById("modal-cancelar").addEventListener("click", () => {
    pendiente = null;
    modal.close();
});

btnConfirmar.addEventListener("click", async () => {
    if (!pendiente) return;
    const { id, activar, boton } = pendiente;
    btnConfirmar.disabled = true;

    try {
        const { ok, datos } = await pedir(`${urlBase}/${id}/estado`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ activo: activar })
        });

        if (!ok) {
            mostrarMensaje(mensajes, "error", datos.message || "No se pudo cambiar el estado del producto", datos.errores);
        } else {
            actualizarCard(boton, datos.payload.activo);
            mostrarMensaje(mensajes, "exito", datos.message);
        }
    } catch (error) {
        console.error("Error al cambiar el estado:", error);
        mostrarMensaje(mensajes, "error", "No se pudo conectar con el servidor");
    } finally {
        btnConfirmar.disabled = false;
        pendiente = null;
        modal.close();
    }
});

// Refleja el nuevo estado en la tarjeta sin recargar la página.
function actualizarCard(boton, activo) {
    const card = boton.closest(".card-producto");
    card.classList.toggle("inactivo", !activo);
    card.querySelector(".estado").textContent = activo ? "Activo" : "Inactivo";
    boton.dataset.activo = String(activo);
    boton.textContent = activo ? "Eliminar" : "Activar";
    boton.classList.toggle("boton-peligro", activo);

    const activos = document.querySelectorAll('[data-accion="estado"][data-activo="true"]').length;
    const total = document.querySelectorAll('[data-accion="estado"]').length;
    document.querySelector(".resumen").textContent = `${activos} activos · ${total - activos} inactivos`;
}

// Crear otro administrador (POST /api/users)
document.getElementById("postUser-form").addEventListener("submit", async event => {
    event.preventDefault();
    const destino = document.getElementById("mensaje-usuario");
    const data = Object.fromEntries(new FormData(event.target).entries());

    try {
        const { ok, datos } = await pedir("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (!ok) return mostrarMensaje(destino, "error", datos.message || "No se pudo crear el usuario", datos.errores);
        event.target.reset();
        mostrarMensaje(destino, "exito", datos.message);
    } catch (error) {
        console.error("Error al crear el usuario:", error);
        mostrarMensaje(destino, "error", "No se pudo conectar con el servidor");
    }
});
