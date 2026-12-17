// Configuración general del front del autoservicio.
// Cambiar estos valores es lo único que hace falta para adaptar la app.
const CONFIG = {
    // URL del backend (Express). Sin barra al final.
    API_URL: "http://localhost:3000",

    // true = usa los productos de js/mock.js y no llama al backend.
    // Sirve para probar el front mientras el back no está listo.
    // Para la entrega tiene que quedar en false.
    USAR_MOCK: true,

    APP_NOMBRE: "TheFierros",
    EMPRESA: "TheFierros S.A.",
    ALUMNOS: ["Nicolas Leipold"], // agregar el apellido

    CATEGORIAS: [
        { id: "herramientas", nombre: "Herramientas" },
        { id: "consumibles", nombre: "Consumibles" }
    ],

    PRODUCTOS_POR_PAGINA: 6
};
