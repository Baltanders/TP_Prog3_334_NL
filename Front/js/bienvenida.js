// Pantalla de bienvenida: pide el nombre antes de dejar ver los productos.
iniciarPantalla("bienvenida");

document.getElementById("titulo-bienvenida").textContent = `Bienvenido a ${CONFIG.APP_NOMBRE}`;

const formBienvenida = document.getElementById("form-bienvenida");
const inputNombre = document.getElementById("nombre");
const errorNombre = document.getElementById("error-nombre");

// Si vuelve a esta pantalla con una compra a medias, la retoma con su nombre.
inputNombre.value = obtenerNombre();
inputNombre.focus();

function validarNombre(nombre) {
    if (nombre.length === 0) return "Ingresá tu nombre para continuar.";
    if (nombre.length < 2) return "El nombre debe tener al menos 2 letras.";
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]+$/.test(nombre)) return "Usá solo letras y espacios.";
    return "";
}

formBienvenida.addEventListener("submit", event => {
    event.preventDefault();
    const nombre = inputNombre.value.trim().replace(/\s+/g, " ");
    const error = validarNombre(nombre);

    errorNombre.textContent = error;
    inputNombre.classList.toggle("invalido", Boolean(error));
    if (error) {
        inputNombre.focus();
        return;
    }

    guardarNombre(nombre);
    window.location.href = "productos.html";
});
