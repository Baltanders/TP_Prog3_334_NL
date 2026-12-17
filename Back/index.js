import express from "express";
import cors from "cors";
import session from "express-session";
import enviroment from "./src/api/config/enviroment.js";
import { iniciarBase } from "./src/api/database/db.js";
import { logguerURL } from "./src/api/middlewares/middlewares.js";
import {
    productRoutes, saleRoutes, surveyRoutes, userRoutes, authRoutes, viewRoutes
} from "./src/api/routes/index.js";
import { join, __dirname } from "./src/api/utils/index.js";

const { port, session_key, front_url } = enviroment;

if (!session_key) {
    console.error("Falta SESSION_KEY en el archivo .env (copiá .env.example como .env y completalo).");
    process.exit(1);
}

const app = express();

app.set("view engine", "ejs");
app.set("views", join(__dirname, "src/views"));

/* ==================== Middlewares ==================== */
// El front del cliente corre en otro puerto (Live Server): solo esos orígenes pueden llamar a la API.
// Si FRONT_URL está vacío se acepta cualquier origen (cómodo para probar).
app.use(cors({ origin: front_url.length ? front_url : true }));
app.use(logguerURL);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, "src/public")));
app.use("/uploads", express.static(join(__dirname, "uploads")));

app.use(session({
    secret: session_key,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 4 } // 4 horas
}));

/* ==================== Rutas ==================== */
app.get("/", (req, res) => res.redirect("/login"));

app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/users", userRoutes);
app.use("/login", authRoutes);
app.use("/dashboard", viewRoutes);

// Rutas de la API que no existen: 404 en JSON.
app.use("/api", (req, res) => res.status(404).json({ message: `No existe ${req.method} ${req.originalUrl}` }));

// Cualquier otra ruta que no existe: página de error.
app.use((req, res) => res.status(404).render("error", { title: "Página no encontrada", mensaje: `No existe ${req.originalUrl}` }));

// Errores no controlados (por ejemplo, JSON mal formado en el body).
app.use((error, req, res, next) => {
    const status = error.status || error.statusCode || 500;
    if (status >= 500) console.error(error);
    const message = status === 400 ? "El cuerpo de la petición no es válido" : "Error interno del servidor";
    if (req.originalUrl.startsWith("/api")) return res.status(status).json({ message });
    res.status(status).send(message);
});

/* ==================== Inicio ==================== */
try {
    await iniciarBase();
    app.listen(port, () => console.log(`Servidor corriendo en http://localhost:${port}`));
} catch (error) {
    console.error("No se pudo conectar a la base de datos. Revisá los datos DB_ del .env.");
    console.error(error.message);
    process.exit(1);
}
