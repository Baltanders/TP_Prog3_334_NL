import { Producto } from "../models/product.models.js";
import { CATEGORIAS, NOMBRES_CATEGORIA } from "../config/constantes.js";
import {
    topProductosVendidos, topVentasCaras, ultimosLogins, ventasPorCategoria, ventasPorDia, resumenEncuestas
} from "./registros.controllers.js";

const categorias = CATEGORIAS.map(id => ({ id, nombre: NOMBRES_CATEGORIA[id] }));

// Mensajes que puede mostrar el dashboard al volver de otra pantalla (?mensaje=creado&id=7).
const MENSAJES = {
    creado: id => `Producto ${id} creado`,
    modificado: id => `Producto ${id} modificado`
};

// GET /dashboard/index   todos los productos separados por tipo, con sus acciones
export const indexView = async (req, res) => {
    try {
        const productos = await Producto.findAll({ order: [["categoria", "ASC"], ["id", "ASC"]] });
        const porCategoria = categorias.map(c => ({ ...c, productos: productos.filter(p => p.categoria === c.id) }));

        const { mensaje, id } = req.query;
        const idResaltado = /^\d+$/.test(id || "") ? Number(id) : null;
        const textoMensaje = MENSAJES[mensaje] && idResaltado ? MENSAJES[mensaje](idResaltado) : null;

        res.render("index", {
            title: "Dashboard",
            about: "Productos",
            porCategoria,
            mensaje: textoMensaje,
            idResaltado,
            totales: {
                activos: productos.filter(p => p.activo).length,
                inactivos: productos.filter(p => !p.activo).length
            }
        });
    } catch (error) {
        console.error("Error al cargar el dashboard:", error);
        res.status(500).render("error", { title: "Error", mensaje: "No se pudo cargar el dashboard" });
    }
};

// GET /dashboard/productos/nuevo   pantalla de alta
export const createView = (req, res) => res.render("producto-form", {
    title: "Agregar producto",
    about: "Agregar producto",
    categorias,
    producto: null
});

// GET /dashboard/productos/:id/editar   pantalla de edición (reutiliza el formulario de alta)
export const updateView = async (req, res) => {
    try {
        const producto = await Producto.findByPk(req.id);
        if (!producto) {
            return res.status(404).render("error", { title: "No encontrado", mensaje: `No existe el producto ${req.id}` });
        }
        res.render("producto-form", {
            title: "Editar producto",
            about: `Editar producto ${producto.id}`,
            categorias,
            producto
        });
    } catch (error) {
        console.error("Error al cargar la edición:", error);
        res.status(500).render("error", { title: "Error", mensaje: "No se pudo cargar el producto" });
    }
};

// GET /dashboard/registros   estadísticas y log de inicios de sesión (requisito de final)
export const registrosView = async (req, res) => {
    try {
        const [productos, ventas, logins, porCategoria, porDia, encuestas] = await Promise.all([
            topProductosVendidos(), topVentasCaras(), ultimosLogins(), ventasPorCategoria(), ventasPorDia(), resumenEncuestas()
        ]);
        res.render("registros", {
            title: "Registros",
            about: "Registros",
            productos, ventas, logins, porCategoria, porDia, encuestas
        });
    } catch (error) {
        console.error("Error al cargar los registros:", error);
        res.status(500).render("error", { title: "Error", mensaje: "No se pudieron cargar los registros" });
    }
};
