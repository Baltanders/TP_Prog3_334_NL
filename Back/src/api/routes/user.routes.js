import { Router } from "express";
import { validateUser } from "../middlewares/middlewares.js";
import { createUserAdmin } from "../controllers/user.controllers.js";

const router = Router();

router.post("/", validateUser, createUserAdmin);

export default router;