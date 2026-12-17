// Importacion Modulo Dotenv
import dotenv from "dotenv";

dotenv.config({ quiet: true });

export default {
    port: process.env.PORT || 3000,
    session_key: process.env.SESSION_KEY,
    front_url: (process.env.FRONT_URL || "").split(",").map(u => u.trim()).filter(Boolean),
    demo: {
        nombre: process.env.DEMO_NOMBRE || "Administrador",
        email: (process.env.DEMO_EMAIL || "").trim().toLowerCase(),
        password: process.env.DEMO_PASSWORD || ""
    },
    database: {
        dialect: process.env.DB_DIALECT || "mysql",
        storage: process.env.DB_STORAGE, // solo para sqlite (pruebas)
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 3306,
        name: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    }
};
