import multer from "multer";
import fs from "fs";
import path from "path";
import { join, __dirname } from "../utils/index.js";
import { CATEGORIAS } from "../config/constantes.js";

/* ==================== Log de peticiones ==================== */
export const logguerURL = (req, res, next) => {
    console.log(`[${new Date().toLocaleString("es-AR")}] ${req.method} ${req.originalUrl}`);
    next();
};

/* ==================== Subida de imágenes (multer) ==================== */
const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 2 * 1024 * 1024;

const crearUpload = carpeta => {
    const destino = join(__dirname, "uploads", carpeta);
    fs.mkdirSync(destino, { recursive: true });

    return multer({
        storage: multer.diskStorage({
            destination: (req, file, cb) => cb(null, destino),
            filename: (req, file, cb) => {
                // Nombre propio: nunca usamos el nombre que manda el usuario tal cual.
                const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".jpg";
                cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
            }
        }),
        limits: { fileSize: MAX_BYTES, files: 1 },
        fileFilter: (req, file, cb) => {
            if (TIPOS_IMAGEN.includes(file.mimetype)) return cb(null, true);
            const error = new Error("El archivo tiene que ser una imagen JPG, PNG, WEBP o GIF");
            error.status = 400;
            cb(error);
        }
    });
};

// Envuelve multer para devolver los errores como JSON 400.
const manejarSubida = upload => (req, res, next) => {
    upload.single("imagen")(req, res, error => {
        if (!error) return next();
        const mensaje = error.code === "LIMIT_FILE_SIZE"
            ? "La imagen no puede pesar más de 2 MB"
            : error.message || "Error al subir la imagen";
        return res.status(400).json({ message: mensaje });
    });
};

export const subirImagenProducto = manejarSubida(crearUpload("productos"));
export const subirImagenEncuesta = manejarSubida(crearUpload("encuestas"));

// Borra el archivo subido si la petición termina rechazada.
export const borrarArchivoSubido = req => {
    if (req.file) fs.unlink(req.file.path, () => {});
};

// Ruta pública de un archivo subido, por ejemplo "/uploads/productos/123.jpg".
export const rutaPublica = (carpeta, file) => `/uploads/${carpeta}/${file.filename}`;

/* ==================== Validaciones ==================== */
const responderErrores = (req, res, errores) => {
    borrarArchivoSubido(req);
    return res.status(400).json({ message: "Datos inválidos", errores });
};

export const validateId = (req, res, next) => {
    const { id } = req.params;
    if (!/^\d+$/.test(id) || Number(id) === 0) {
        return res.status(400).json({ message: "El id debe ser un número entero positivo" });
    }
    req.id = Number(id);
    next();
};

// Igual que validateId, pero para las pantallas EJS: muestra una página de error.
export const validateIdVista = (req, res, next) => {
    const { id } = req.params;
    if (!/^\d+$/.test(id) || Number(id) === 0) {
        return res.status(400).render("error", { title: "Id inválido", mensaje: "El id debe ser un número entero positivo" });
    }
    req.id = Number(id);
    next();
};

// Paginación y filtros del listado de productos.
export const validatePaginacion = (req, res, next) => {
    const errores = [];
    const { page = "1", limit = "6", categoria } = req.query;

    if (!/^\d+$/.test(page) || Number(page) < 1) errores.push("page debe ser un entero mayor a 0");
    if (!/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 50) errores.push("limit debe ser un entero entre 1 y 50");
    if (categoria !== undefined && !CATEGORIAS.includes(categoria)) errores.push(`categoria debe ser ${CATEGORIAS.join(" o ")}`);

    if (errores.length) return res.status(400).json({ message: "Parámetros inválidos", errores });

    req.paginacion = { page: Number(page), limit: Number(limit), categoria };
    next();
};

// Alta (imagen obligatoria) y modificación (imagen opcional) de productos.
// Funciona con JSON o con multipart/form-data (los números llegan como texto).
const validarProducto = ({ imagenObligatoria }) => (req, res, next) => {
    const errores = [];
    const nombre = typeof req.body.nombre === "string" ? req.body.nombre.trim() : "";
    const precio = Number(req.body.precio);
    const { categoria } = req.body;

    if (nombre.length < 2 || nombre.length > 100) errores.push("El nombre debe tener entre 2 y 100 caracteres");
    if (req.body.precio === undefined || req.body.precio === "" || !Number.isFinite(precio) || precio <= 0) {
        errores.push("El precio debe ser un número mayor a 0");
    } else if (precio > 99999999) {
        errores.push("El precio es demasiado alto");
    }
    if (!CATEGORIAS.includes(categoria)) errores.push(`La categoría debe ser ${CATEGORIAS.join(" o ")}`);
    if (imagenObligatoria && !req.file) errores.push("La imagen es obligatoria");

    if (req.body.activo !== undefined && !["true", "false", "1", "0", true, false, 1, 0].includes(req.body.activo)) {
        errores.push("activo debe ser true o false");
    }

    if (errores.length) return responderErrores(req, res, errores);

    req.producto = { nombre, precio: Math.round(precio * 100) / 100, categoria };
    if (req.body.activo !== undefined) req.producto.activo = ["true", "1", true, 1].includes(req.body.activo);
    next();
};

export const validateProductCreate = validarProducto({ imagenObligatoria: true });
export const validateProductUpdate = validarProducto({ imagenObligatoria: false });

export const validateEstado = (req, res, next) => {
    const { activo } = req.body;
    if (typeof activo !== "boolean") {
        return res.status(400).json({ message: "activo debe ser true o false" });
    }
    next();
};

// Venta: { cliente, items: [{ id, cantidad }] }
export const validateSale = (req, res, next) => {
    const errores = [];
    const cliente = typeof req.body.cliente === "string" ? req.body.cliente.trim().replace(/\s+/g, " ") : "";
    const { items } = req.body;

    if (cliente.length < 2 || cliente.length > 60) errores.push("El nombre del cliente debe tener entre 2 y 60 caracteres");

    if (!Array.isArray(items) || items.length === 0) {
        errores.push("La venta tiene que tener al menos un producto");
    } else if (items.length > 100) {
        errores.push("La venta tiene demasiados productos");
    } else {
        items.forEach((item, i) => {
            if (!item || !Number.isInteger(item.id) || item.id < 1) errores.push(`items[${i}].id debe ser un entero positivo`);
            if (!item || !Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > 99) {
                errores.push(`items[${i}].cantidad debe ser un entero entre 1 y 99`);
            }
        });
    }

    if (errores.length) return res.status(400).json({ message: "Datos inválidos", errores });

    // Si el mismo producto viene dos veces, se suman las cantidades.
    const agrupados = new Map();
    items.forEach(({ id, cantidad }) => agrupados.set(id, (agrupados.get(id) || 0) + cantidad));
    req.venta = { cliente, items: [...agrupados].map(([id, cantidad]) => ({ id, cantidad })) };
    next();
};

// Encuesta (multipart): opinion, email, puntuacion, recomienda, venta_id?, imagen?
export const validateSurvey = (req, res, next) => {
    const errores = [];
    const opinion = typeof req.body.opinion === "string" ? req.body.opinion.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const puntuacion = Number(req.body.puntuacion);
    const { recomienda, venta_id } = req.body;

    if (opinion.length < 10 || opinion.length > 500) errores.push("La opinión debe tener entre 10 y 500 caracteres");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 150) errores.push("El email no es válido");
    if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 10) errores.push("La puntuación debe ser un entero de 1 a 10");
    if (recomienda !== undefined && !["0", "1", "true", "false"].includes(String(recomienda))) errores.push("recomienda debe ser 0 o 1");
    if (venta_id !== undefined && venta_id !== "" && !/^\d+$/.test(String(venta_id))) errores.push("venta_id debe ser un entero positivo");

    if (errores.length) return responderErrores(req, res, errores);

    req.encuesta = {
        opinion,
        email,
        puntuacion,
        recomienda: ["1", "true"].includes(String(recomienda)),
        venta_id: venta_id ? Number(venta_id) : null
    };
    next();
};

// Alta de usuario administrador: { nombre, email, password }
export const validateUser = (req, res, next) => {
    const errores = [];
    const nombre = typeof req.body.nombre === "string" ? req.body.nombre.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const { password } = req.body;

    if (nombre.length < 2 || nombre.length > 100) errores.push("El nombre debe tener entre 2 y 100 caracteres");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errores.push("El email no es válido");
    if (typeof password !== "string" || password.length < 6 || password.length > 72) {
        errores.push("La contraseña debe tener entre 6 y 72 caracteres");
    }

    if (errores.length) return res.status(400).json({ message: "Datos inválidos", errores });

    req.usuario = { nombre, email, password };
    next();
};

export const validateLogin = (req, res, next) => {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!email || !password) {
        return res.status(400).render("login", {
            title: "Login",
            about: "Ingresá tu email y contraseña",
            error: "Los dos campos son obligatorios",
            email
        });
    }
    req.credenciales = { email, password };
    next();
};

/* ==================== Sesión de administrador ==================== */

// Para las vistas EJS: sin sesión, al login.
export const requireLogin = (req, res, next) => {
    if (!req.session.user) return res.redirect("/login");
    res.locals.usuario = req.session.user;
    next();
};

// Para la API: sin sesión, 401 en JSON.
export const requireAdminApi = (req, res, next) => {
    if (!req.session.user) {
        borrarArchivoSubido(req);
        return res.status(401).json({ message: "Necesitás iniciar sesión como administrador" });
    }
    next();
};
