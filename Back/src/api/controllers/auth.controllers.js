import bcrypt from "bcrypt";
import { Usuario, LogLogin } from "../models/product.models.js";

const renderLogin = (res, extra = {}, status = 200) => res.status(status).render("login", {
    title: "Login",
    about: "Ingresá tu email y contraseña",
    ...extra
});

// GET /login
export const loginView = (req, res) => {
    if (req.session.user) return res.redirect("/dashboard/index");
    renderLogin(res);
};

// POST /login
export const login = async (req, res) => {
    const { email, password } = req.credenciales;
    try {
        const usuario = await Usuario.scope("conPassword").findOne({ where: { email, es_admin: true } });
        const ok = usuario ? await bcrypt.compare(password, usuario.password) : false;

        // Se registra cada intento en el log (los exitosos se ven en Registros).
        await LogLogin.create({ email, exitoso: ok, ip: req.ip, usuario_id: usuario ? usuario.id : null });

        if (!ok) {
            // Mismo mensaje para email o contraseña incorrectos: no revela qué usuarios existen.
            return renderLogin(res, { error: "Email o contraseña incorrectos", email }, 401);
        }

        // Nueva sesión al loguearse (evita fijación de sesión).
        req.session.regenerate(error => {
            if (error) {
                console.error("Error al crear la sesión:", error);
                return renderLogin(res, { error: "No se pudo iniciar sesión", email }, 500);
            }
            req.session.user = { id: usuario.id, nombre: usuario.nombre, email: usuario.email };
            res.redirect("/dashboard/index");
        });
    } catch (error) {
        console.error("Error en el login:", error);
        renderLogin(res, { error: "Error interno, probá de nuevo", email }, 500);
    }
};

// POST /login/destroy
export const logout = (req, res) => {
    req.session.destroy(error => {
        if (error) console.error("Error al cerrar la sesión:", error);
        res.clearCookie("connect.sid");
        res.redirect("/login");
    });
};
