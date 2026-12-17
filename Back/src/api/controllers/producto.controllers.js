import fs from "fs";
import { Producto } from "../models/product.models.js";
import { join, __dirname } from "../utils/index.js";
import { borrarArchivoSubido, rutaPublica } from "../middlewares/middlewares.js";

// GET /api/products?categoria=&page=&limit=   (solo activos, para el cliente)
export const getProducts = async (req, res) => {
    try {
        const { page, limit, categoria } = req.paginacion;
        const where = { activo: true };
        if (categoria) where.categoria = categoria;

        const { count, rows } = await Producto.findAndCountAll({
            where,
            limit,
            offset: (page - 1) * limit,
            order: [["id", "ASC"]]
        });

        res.status(200).json({
            total: count,
            page,
            pages: Math.max(1, Math.ceil(count / limit)),
            payload: rows
        });
    } catch (error) {
        console.error("Error al obtener productos:", error);
        res.status(500).json({ message: "Error interno al obtener productos" });
    }
};

// GET /api/products/:id   (para el cliente: 404 si no existe o está inactivo;
// con sesión de administrador también devuelve los inactivos, para poder reactivarlos)
export const getProductById = async (req, res) => {
    try {
        const where = req.session?.user ? { id: req.id } : { id: req.id, activo: true };
        const producto = await Producto.findOne({ where });
        if (!producto) {
            return res.status(404).json({ message: `No se encontró el producto ${req.id}` });
        }
        res.status(200).json({ payload: producto });
    } catch (error) {
        console.error("Error al obtener producto:", error);
        res.status(500).json({ message: "Error interno al obtener el producto" });
    }
};

// POST /api/products   (multipart con imagen, admin)
export const createProduct = async (req, res) => {
    try {
        const producto = await Producto.create({
            ...req.producto,
            imagen: rutaPublica("productos", req.file),
            activo: req.producto.activo ?? true
        });
        res.status(201).json({ message: `Producto ${producto.id} creado`, payload: producto });
    } catch (error) {
        borrarArchivoSubido(req);
        console.error("Error al crear producto:", error);
        res.status(500).json({ message: "Error interno al crear el producto" });
    }
};

// PUT /api/products/:id   (multipart, imagen opcional, admin)
export const updateProduct = async (req, res) => {
    try {
        const producto = await Producto.findByPk(req.id);
        if (!producto) {
            borrarArchivoSubido(req);
            return res.status(404).json({ message: `No se encontró el producto ${req.id}` });
        }

        const imagenAnterior = producto.imagen;
        const cambios = { ...req.producto };
        if (req.file) cambios.imagen = rutaPublica("productos", req.file);
        await producto.update(cambios);

        // Si se subió una imagen nueva, se borra la anterior (solo si era un archivo subido, no las de ejemplo).
        if (req.file && imagenAnterior.startsWith("/uploads/productos/")) {
            fs.unlink(join(__dirname, imagenAnterior), () => {});
        }

        res.status(200).json({ message: `Producto ${producto.id} actualizado`, payload: producto });
    } catch (error) {
        borrarArchivoSubido(req);
        console.error("Error al actualizar producto:", error);
        res.status(500).json({ message: "Error interno al actualizar el producto" });
    }
};

// PATCH /api/products/:id/estado   body { activo: true|false }   (baja lógica y reactivación, admin)
export const changeProductState = async (req, res) => {
    try {
        const producto = await Producto.findByPk(req.id);
        if (!producto) return res.status(404).json({ message: `No se encontró el producto ${req.id}` });

        await producto.update({ activo: req.body.activo });
        res.status(200).json({
            message: `Producto ${producto.id} ${producto.activo ? "activado" : "desactivado"}`,
            payload: producto
        });
    } catch (error) {
        console.error("Error al cambiar el estado:", error);
        res.status(500).json({ message: "Error interno al cambiar el estado del producto" });
    }
};

// DELETE /api/products/:id   (baja lógica: no borra la fila, admin)
export const removeProduct = async (req, res) => {
    req.body = { activo: false };
    return changeProductState(req, res);
};
