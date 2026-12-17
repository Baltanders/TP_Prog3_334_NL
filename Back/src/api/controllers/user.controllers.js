import bcrypt from "bcrypt";
import { Usuario } from "../models/product.models.js";

// POST /api/users   body { nombre, email, password }
// El primer administrador se crea sin sesión. Si ya hay alguno, hace falta estar logueado.
export const createUserAdmin = async (req, res) => {
    try {
        const hayUsuarios = (await Usuario.count()) > 0;
        if (hayUsuarios && !req.session.user) {
            return res.status(401).json({ message: "Ya existe un administrador: iniciá sesión para crear otro" });
        }

        const { nombre, email, password } = req.usuario;
        if (await Usuario.findOne({ where: { email } })) {
            return res.status(409).json({ message: "Ya existe un usuario con ese email" });
        }

        const hash = await bcrypt.hash(password, 10);
        const usuario = await Usuario.create({ nombre, email, password: hash, es_admin: true });

        res.status(201).json({
            message: "Usuario administrador creado",
            payload: { id: usuario.id, nombre: usuario.nombre, email: usuario.email }
        });
    } catch (error) {
        console.error("Error al crear usuario:", error);
        res.status(500).json({ message: "Error interno al crear el usuario" });
    }
};
