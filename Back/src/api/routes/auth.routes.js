import { Router } from "express";
import { validateLogin } from "../middlewares/middlewares.js";
import { loginView, login, logout } from "../controllers/auth.controllers.js";
import enviroment from "../config/enviroment.js";

const router = Router();

// Datos del botón de acceso rápido del login: salen del .env, nunca quedan escritos en la vista.
const { demo } = enviroment;
router.use((req, res, next) => {
    res.locals.demo = demo.email && demo.password ? { email: demo.email, password: demo.password } : null;
    next();
});

router.get("/", loginView);
router.post("/", validateLogin, login);
router.post("/destroy", logout);

export default router;
