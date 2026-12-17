// Pantalla de encuesta (requisito de final): textarea, email, checkbox, slider y file.
iniciarPantalla("encuesta");
iniciarEncuesta();

function iniciarEncuesta() {
    const form = document.getElementById("form-encuesta");
    const opinion = document.getElementById("opinion");
    const email = document.getElementById("email");
    const puntuacion = document.getElementById("puntuacion");
    const imagen = document.getElementById("imagen");
    const acepta = document.getElementById("acepta");
    const btnEnviar = document.getElementById("btn-enviar");

    const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
    const MAX_BYTES = 2 * 1024 * 1024;

    // Contador de caracteres y valor del slider en vivo.
    const contadorOpinion = document.getElementById("contador-opinion");
    const valorPuntuacion = document.getElementById("valor-puntuacion");
    opinion.addEventListener("input", () => { contadorOpinion.textContent = opinion.value.length; });
    puntuacion.addEventListener("input", () => { valorPuntuacion.textContent = puntuacion.value; });

    // Cada validador devuelve "" si está bien o el mensaje de error.
    const validadores = {
        opinion: () => {
            const texto = opinion.value.trim();
            if (texto.length === 0) return "Contanos tu opinión.";
            if (texto.length < 10) return "La opinión debe tener al menos 10 caracteres.";
            if (texto.length > 500) return "La opinión puede tener hasta 500 caracteres.";
            return "";
        },
        email: () => {
            const valor = email.value.trim();
            if (valor.length === 0) return "Ingresá tu email.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) return "El email no tiene un formato válido.";
            return "";
        },
        puntuacion: () => {
            const valor = Number(puntuacion.value);
            if (!Number.isInteger(valor) || valor < 1 || valor > 10) return "La puntuación debe ser de 1 a 10.";
            return "";
        },
        imagen: () => {
            const archivo = imagen.files[0];
            if (!archivo) return "";
            if (!TIPOS_IMAGEN.includes(archivo.type)) return "El archivo tiene que ser una imagen JPG, PNG o WEBP.";
            if (archivo.size > MAX_BYTES) return "La imagen no puede pesar más de 2 MB.";
            return "";
        },
        acepta: () => (acepta.checked ? "" : "Tenés que aceptar para enviar la encuesta.")
    };

    const campos = { opinion, email, puntuacion, imagen, acepta };

    function validarCampo(nombre) {
        const mensaje = validadores[nombre]();
        document.getElementById(`error-${nombre}`).textContent = mensaje;
        campos[nombre].classList.toggle("invalido", Boolean(mensaje));
        campos[nombre].setAttribute("aria-invalid", String(Boolean(mensaje)));
        return !mensaje;
    }

    // Valida cada campo al salir de él, y de nuevo mientras corrige.
    Object.keys(campos).forEach(nombre => {
        const evento = nombre === "imagen" || nombre === "acepta" ? "change" : "blur";
        campos[nombre].addEventListener(evento, () => validarCampo(nombre));
        campos[nombre].addEventListener("input", () => {
            if (campos[nombre].classList.contains("invalido")) validarCampo(nombre);
        });
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const resultados = Object.keys(campos).map(validarCampo);
        if (resultados.includes(false)) {
            const primero = Object.keys(campos).find(n => campos[n].classList.contains("invalido"));
            campos[primero].focus();
            return;
        }

        const formData = new FormData();
        formData.append("opinion", opinion.value.trim());
        formData.append("email", email.value.trim());
        formData.append("puntuacion", puntuacion.value);
        formData.append("recomienda", document.getElementById("recomienda").checked ? "1" : "0");
        formData.append("fecha", new Date().toISOString());
        const venta = obtenerUltimaVenta();
        if (venta && venta.id) formData.append("venta_id", venta.id);
        if (imagen.files[0]) formData.append("imagen", imagen.files[0]);

        btnEnviar.disabled = true;
        btnEnviar.textContent = "Enviando...";

        try {
            await enviarEncuesta(formData);
            await avisar("¡Gracias por tu opinión!", "Tu encuesta se guardó correctamente. Te esperamos de nuevo.", "Volver al inicio");
            reiniciarAutoservicio();
        } catch (error) {
            console.error("Error al enviar la encuesta:", error);
            await avisar("No se pudo enviar la encuesta", error.message || "Probá de nuevo en un momento.");
            btnEnviar.disabled = false;
            btnEnviar.textContent = "Enviar encuesta";
        }
    });

    document.getElementById("btn-omitir").addEventListener("click", reiniciarAutoservicio);
}
