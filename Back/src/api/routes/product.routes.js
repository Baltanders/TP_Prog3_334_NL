import { Router } from "express";
import {
    validateId, validatePaginacion, validateProductCreate, validateProductUpdate,
    validateEstado, subirImagenProducto, requireAdminApi
} from "../middlewares/middlewares.js";
import {
    getProducts, getProductById, createProduct, updateProduct, changeProductState, removeProduct
} from "../controllers/producto.controllers.js";

const router = Router();

// Públicas (las usa el front del cliente)
router.get("/", validatePaginacion, getProducts);
router.get("/:id", validateId, getProductById);

// Solo administrador (back office). requireAdminApi va antes de multer para no guardar archivos sin sesión.
router.post("/", requireAdminApi, subirImagenProducto, validateProductCreate, createProduct);
router.put("/:id", requireAdminApi, validateId, subirImagenProducto, validateProductUpdate, updateProduct);
router.patch("/:id/estado", requireAdminApi, validateId, validateEstado, changeProductState);
router.delete("/:id", requireAdminApi, validateId, removeProduct); // baja lógica

export default router;
