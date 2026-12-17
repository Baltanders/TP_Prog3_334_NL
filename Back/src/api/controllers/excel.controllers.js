// Descargas en Excel del back office (ventas y encuestas) con exceljs.
import ExcelJS from "exceljs";
import { Encuesta } from "../models/product.models.js";
import { buscarVentasConProductos, formatearVenta } from "./venta.controllers.js";
import { NOMBRES_CATEGORIA } from "../config/constantes.js";

// Excel guarda las fechas sin zona horaria: la corremos para que muestre la hora local del servidor.
const fechaLocal = fecha => {
    const d = new Date(fecha);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000);
};

const FORMATO_PESOS = '"$"#,##0.00';
const FORMATO_FECHA = "dd/mm/yyyy hh:mm";

const prepararHoja = (libro, nombre, columnas) => {
    const hoja = libro.addWorksheet(nombre);
    hoja.columns = columnas;
    hoja.getRow(1).font = { bold: true };
    hoja.views = [{ state: "frozen", ySplit: 1 }];
    return hoja;
};

const enviarLibro = async (res, libro, nombreArchivo) => {
    const hoy = fechaLocal(new Date()).toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${nombreArchivo}-${hoy}.xlsx"`);
    await libro.xlsx.write(res);
    res.end();
};

// GET /api/sales/excel   (admin)
export const descargarVentasExcel = async (req, res) => {
    try {
        const ventas = (await buscarVentasConProductos()).map(formatearVenta);
        const libro = new ExcelJS.Workbook();
        libro.creator = "FerreAuto";

        const hojaVentas = prepararHoja(libro, "Ventas", [
            { header: "Venta", key: "id", width: 8 },
            { header: "Fecha", key: "fecha", width: 18, style: { numFmt: FORMATO_FECHA } },
            { header: "Cliente", key: "cliente", width: 26 },
            { header: "Unidades", key: "unidades", width: 10 },
            { header: "Total", key: "total", width: 14, style: { numFmt: FORMATO_PESOS } }
        ]);
        const hojaDetalle = prepararHoja(libro, "Detalle", [
            { header: "Venta", key: "venta", width: 8 },
            { header: "Fecha", key: "fecha", width: 18, style: { numFmt: FORMATO_FECHA } },
            { header: "Cliente", key: "cliente", width: 26 },
            { header: "Producto", key: "producto", width: 34 },
            { header: "Categoría", key: "categoria", width: 14 },
            { header: "Cantidad", key: "cantidad", width: 10 },
            { header: "Precio unitario", key: "precio", width: 16, style: { numFmt: FORMATO_PESOS } },
            { header: "Subtotal", key: "subtotal", width: 14, style: { numFmt: FORMATO_PESOS } }
        ]);

        ventas.forEach(v => {
            const fecha = fechaLocal(v.fecha);
            hojaVentas.addRow({
                id: v.id, fecha, cliente: v.cliente, total: v.total,
                unidades: v.productos.reduce((acc, p) => acc + p.cantidad, 0)
            });
            v.productos.forEach(p => hojaDetalle.addRow({
                venta: v.id, fecha, cliente: v.cliente, producto: p.nombre,
                categoria: NOMBRES_CATEGORIA[p.categoria], cantidad: p.cantidad,
                precio: p.precio_unitario, subtotal: p.subtotal
            }));
        });

        const filaTotal = hojaVentas.addRow({ cliente: "TOTAL", total: ventas.reduce((acc, v) => acc + v.total, 0) });
        filaTotal.font = { bold: true };

        await enviarLibro(res, libro, "ventas");
    } catch (error) {
        console.error("Error al generar el Excel de ventas:", error);
        res.status(500).json({ message: "No se pudo generar el Excel de ventas" });
    }
};

// GET /api/surveys/excel   (admin)
export const descargarEncuestasExcel = async (req, res) => {
    try {
        const encuestas = await Encuesta.findAll({ order: [["fecha", "DESC"]] });
        const libro = new ExcelJS.Workbook();
        libro.creator = "FerreAuto";

        const hoja = prepararHoja(libro, "Encuestas", [
            { header: "Id", key: "id", width: 6 },
            { header: "Fecha", key: "fecha", width: 18, style: { numFmt: FORMATO_FECHA } },
            { header: "Email", key: "email", width: 30 },
            { header: "Puntuación (1 a 10)", key: "puntuacion", width: 18 },
            { header: "Recomienda", key: "recomienda", width: 12 },
            { header: "Opinión", key: "opinion", width: 60, style: { alignment: { wrapText: true, vertical: "top" } } },
            { header: "Venta", key: "venta", width: 8 },
            { header: "Imagen", key: "imagen", width: 40 }
        ]);

        const base = `${req.protocol}://${req.get("host")}`;
        encuestas.forEach(e => hoja.addRow({
            id: e.id,
            fecha: fechaLocal(e.fecha),
            email: e.email,
            puntuacion: e.puntuacion,
            recomienda: e.recomienda ? "Sí" : "No",
            opinion: e.opinion,
            venta: e.venta_id ?? "",
            imagen: e.imagen ? `${base}${e.imagen}` : ""
        }));

        await enviarLibro(res, libro, "encuestas");
    } catch (error) {
        console.error("Error al generar el Excel de encuestas:", error);
        res.status(500).json({ message: "No se pudo generar el Excel de encuestas" });
    }
};
