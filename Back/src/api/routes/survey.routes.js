import { Router } from "express";
import { subirImagenEncuesta, validateSurvey, requireAdminApi } from "../middlewares/middlewares.js";
import { createSurvey, getSurveys } from "../controllers/encuesta.controllers.js";
import { descargarEncuestasExcel } from "../controllers/excel.controllers.js";

const router = Router();

router.post("/", subirImagenEncuesta, validateSurvey, createSurvey);
router.get("/", requireAdminApi, getSurveys);
router.get("/excel", requireAdminApi, descargarEncuestasExcel);

export default router;
