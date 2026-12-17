// Consultas de la pantalla Registros (requisito de final), hechas con Sequelize.
import { fn, col, literal } from "sequelize";
import { Producto, Venta, VentaProducto, Encuesta, LogLogin } from "../models/product.models.js";
import { NOMBRES_CATEGORIA } from "../config/constantes.js";

const redondear = n => Math.round(Number(n || 0) * 100) / 100;

// Los 10 productos con más unidades vendidas.
export const topProductosVendidos = async () => {
    const filas = await VentaProducto.findAll({
        attributes: [
            "producto_id",
            [fn("SUM", col("cantidad")), "unidades"],
            [fn("SUM", literal("cantidad * precio_unitario")), "recaudado"],
            [fn("COUNT", fn("DISTINCT", col("venta_id"))), "ventas"]
        ],
        include: [{ model: Producto, as: "producto", attributes: ["nombre", "categoria", "activo"] }],
        group: ["producto_id", "producto.id"],
        order: [[literal("unidades"), "DESC"], [literal("recaudado"), "DESC"]],
        limit: 10
    });

    return filas.map(f => ({
        id: f.producto_id,
        nombre: f.producto.nombre,
        categoria: NOMBRES_CATEGORIA[f.producto.categoria],
        activo: f.producto.activo,
        unidades: Number(f.get("unidades")),
        ventas: Number(f.get("ventas")),
        recaudado: redondear(f.get("recaudado"))
    }));
};

// Las 10 ventas de mayor total.
export const topVentasCaras = async () => {
    const ventas = await Venta.findAll({
        attributes: ["id", "cliente", "fecha", "total"],
        order: [["total", "DESC"], ["fecha", "DESC"]],
        limit: 10
    });
    return ventas.map(v => v.get({ plain: true }));
};

// Últimos inicios de sesión del back office (LOG).
export const ultimosLogins = async (limite = 20) => {
    const logs = await LogLogin.findAll({ order: [["fecha", "DESC"], ["id", "DESC"]], limit: limite });
    return logs.map(l => l.get({ plain: true }));
};

// Estadística 1: unidades y recaudación por categoría.
export const ventasPorCategoria = async () => {
    const filas = await VentaProducto.findAll({
        attributes: [
            [col("producto.categoria"), "categoria"],
            [fn("SUM", col("cantidad")), "unidades"],
            [fn("SUM", literal("cantidad * precio_unitario")), "recaudado"]
        ],
        include: [{ model: Producto, as: "producto", attributes: [] }],
        group: ["producto.categoria"],
        raw: true
    });

    const total = filas.reduce((acc, f) => acc + Number(f.recaudado), 0);
    return Object.keys(NOMBRES_CATEGORIA).map(id => {
        const fila = filas.find(f => f.categoria === id);
        const recaudado = redondear(fila?.recaudado);
        return {
            categoria: NOMBRES_CATEGORIA[id],
            unidades: Number(fila?.unidades || 0),
            recaudado,
            porcentaje: total ? Math.round((recaudado / total) * 1000) / 10 : 0
        };
    });
};

// Estadística 2: ventas por día (últimos 7 días con ventas).
export const ventasPorDia = async () => {
    const filas = await Venta.findAll({
        attributes: [
            [fn("DATE", col("fecha")), "dia"],
            [fn("COUNT", col("id")), "cantidad"],
            [fn("SUM", col("total")), "recaudado"]
        ],
        group: [fn("DATE", col("fecha"))],
        order: [[fn("DATE", col("fecha")), "DESC"]],
        limit: 7,
        raw: true
    });

    return filas.map(f => {
        const cantidad = Number(f.cantidad);
        const recaudado = redondear(f.recaudado);
        return { dia: String(f.dia).slice(0, 10), cantidad, recaudado, promedio: redondear(recaudado / cantidad) };
    });
};

// Estadística 3: resumen de las encuestas.
export const resumenEncuestas = async () => {
    const fila = await Encuesta.findOne({
        attributes: [
            [fn("COUNT", col("id")), "cantidad"],
            [fn("AVG", col("puntuacion")), "promedio"],
            [fn("SUM", literal("CASE WHEN recomienda THEN 1 ELSE 0 END")), "recomiendan"]
        ],
        raw: true
    });

    const cantidad = Number(fila?.cantidad || 0);
    const recomiendan = Number(fila?.recomiendan || 0);
    return {
        cantidad,
        promedio: cantidad ? Math.round(Number(fila.promedio) * 10) / 10 : 0,
        recomiendan,
        porcentaje: cantidad ? Math.round((recomiendan / cantidad) * 1000) / 10 : 0
    };
};
