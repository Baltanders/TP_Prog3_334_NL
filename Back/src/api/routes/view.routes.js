import { Router } from "express";
import { requireLogin, validateIdVista } from "../middlewares/middlewares.js";
import { indexView, createView, updateView, registrosView } from "../controllers/view.controllers.js";

const router = Router();

router.use(requireLogin); // todas las pantallas del back office piden sesión

router.get("/", (req, res) => res.redirect("/dashboard/index"));
router.get("/index", indexView);                                    // dashboard
router.get("/productos/nuevo", createView);                         // alta
router.get("/productos/:id/editar", validateIdVista, updateView);   // modificación
router.get("/registros", registrosView);                            // registros (final)

export default router;
