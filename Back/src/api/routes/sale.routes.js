import { Router } from "express";
import { validateId, validateSale, requireAdminApi } from "../middlewares/middlewares.js";
import { createSale, getSales, getSaleById } from "../controllers/venta.controllers.js";
import { descargarVentasExcel } from "../controllers/excel.controllers.js";

const router = Router();

router.post("/", validateSale, createSale);                     // el cliente confirma la compra
router.get("/", requireAdminApi, getSales);                     // admin: ventas con sus productos
router.get("/excel", requireAdminApi, descargarVentasExcel);     // admin: listado de ventas en Excel
router.get("/:id", requireAdminApi, validateId, getSaleById);

export default router;
