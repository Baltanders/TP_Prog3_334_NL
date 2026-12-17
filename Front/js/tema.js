// Se carga en el <head> sin defer para aplicar el tema antes de pintar la página
// y evitar el "parpadeo" al recargar.
(function () {
    const guardado = localStorage.getItem("tema");
    const tema = guardado === "oscuro" || guardado === "claro"
        ? guardado
        : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro");
    document.documentElement.dataset.tema = tema;
})();
