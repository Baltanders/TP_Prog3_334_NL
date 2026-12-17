import { Encuesta, Venta } from "../models/product.models.js";
import { borrarArchivoSubido, rutaPublica } from "../middlewares/middlewares.js";

// POST /api/surveys   (multipart, imagen opcional) - se guarda con la fecha actual del servidor
export const createSurvey = async (req, res) => {
    try {
        const datos = { ...req.encuesta, fecha: new Date() };
        if (req.file) datos.imagen = rutaPublica("encuestas", req.file);

        // Si mandan una venta que no existe, la encuesta se guarda igual pero sin vincular.
        if (datos.venta_id && !(await Venta.findByPk(datos.venta_id))) datos.venta_id = null;

        const encuesta = await Encuesta.create(datos);
        res.status(201).json({ message: "¡Gracias! Tu encuesta se guardó", payload: { id: encuesta.id } });
    } catch (error) {
        borrarArchivoSubido(req);
        console.error("Error al guardar la encuesta:", error);
        res.status(500).json({ message: "Error interno al guardar la encuesta" });
    }
};

// GET /api/surveys   (admin)
export const getSurveys = async (req, res) => {
    try {
        const encuestas = await Encuesta.findAll({ order: [["fecha", "DESC"]] });
        res.status(200).json({ total: encuestas.length, payload: encuestas });
    } catch (error) {
        console.error("Error al obtener encuestas:", error);
        res.status(500).json({ message: "Error interno al obtener las encuestas" });
    }
};
