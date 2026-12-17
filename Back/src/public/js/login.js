// Botón de acceso rápido: completa el formulario con el admin de demo (los datos vienen del .env).
const botonAcceso = document.getElementById("accesoRapido");
if (botonAcceso) {
    botonAcceso.addEventListener("click", () => {
        document.getElementById("emailUser").value = botonAcceso.dataset.email;
        document.getElementById("passwordUser").value = botonAcceso.dataset.password;
    });
}
