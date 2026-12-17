import { sequelize, Producto, Venta } from "../models/product.models.js";

// POST /api/sales   body { cliente, items: [{ id, cantidad }] }
// El total se calcula acá con los precios de la BD, no con lo que manda el front.
export const createSale = async (req, res) => {
    const { cliente, items } = req.venta;
    const t = await sequelize.transaction();

    try {
        const ids = items.map(i => i.id);
        const productos = await Producto.findAll({ where: { id: ids, activo: true }, transaction: t });

        if (productos.length !== ids.length) {
            await t.rollback();
            const encontrados = productos.map(p => p.id);
            const faltan = ids.filter(id => !encontrados.includes(id));
            return res.status(400).json({
                message: "Algunos productos ya no están disponibles",
                errores: faltan.map(id => `El producto ${id} no existe o está inactivo`)
            });
        }

        let total = 0;
        const detalle = items.map(({ id, cantidad }) => {
            const producto = productos.find(p => p.id === id);
            total += producto.precio * cantidad;
            return { producto, cantidad };
        });
        total = Math.round(total * 100) / 100;

        const venta = await Venta.create({ cliente, total }, { transaction: t });
        for (const { producto, cantidad } of detalle) {
            await venta.addProducto(producto, {
                through: { cantidad, precio_unitario: producto.precio },
                transaction: t
            });
        }

        await t.commit();
        res.status(201).json({
            message: "Venta registrada",
            payload: { id: venta.id, cliente: venta.cliente, fecha: venta.fecha, total: venta.total }
        });
    } catch (error) {
        await t.rollback();
        console.error("Error al registrar la venta:", error);
        res.status(500).json({ message: "Error interno al registrar la venta" });
    }
};

// Formato prolijo de una venta con sus productos.
export const formatearVenta = venta => ({
    id: venta.id,
    cliente: venta.cliente,
    fecha: venta.fecha,
    total: venta.total,
    productos: (venta.productos || []).map(p => ({
        id: p.id,
        nombre: p.nombre,
        categoria: p.categoria,
        cantidad: p.VentaProducto.cantidad,
        precio_unitario: p.VentaProducto.precio_unitario,
        subtotal: Math.round(p.VentaProducto.cantidad * p.VentaProducto.precio_unitario * 100) / 100
    }))
});

export const buscarVentasConProductos = () => Venta.findAll({
    include: [{
        model: Producto,
        as: "productos",
        attributes: ["id", "nombre", "categoria"],
        through: { attributes: ["cantidad", "precio_unitario"] }
    }],
    order: [["fecha", "DESC"], ["id", "DESC"]]
});

// GET /api/sales   (admin) ventas con sus productos asociados
export const getSales = async (req, res) => {
    try {
        const ventas = await buscarVentasConProductos();
        res.status(200).json({ total: ventas.length, payload: ventas.map(formatearVenta) });
    } catch (error) {
        console.error("Error al obtener ventas:", error);
        res.status(500).json({ message: "Error interno al obtener las ventas" });
    }
};

// GET /api/sales/:id   (admin)
export const getSaleById = async (req, res) => {
    try {
        const venta = await Venta.findByPk(req.id, {
            include: [{ model: Producto, as: "productos", attributes: ["id", "nombre", "categoria"], through: { attributes: ["cantidad", "precio_unitario"] } }]
        });
        if (!venta) return res.status(404).json({ message: `No se encontró la venta ${req.id}` });
        res.status(200).json({ payload: formatearVenta(venta) });
    } catch (error) {
        console.error("Error al obtener la venta:", error);
        res.status(500).json({ message: "Error interno al obtener la venta" });
    }
};
