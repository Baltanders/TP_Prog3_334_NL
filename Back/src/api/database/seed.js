// Carga productos de ejemplo y el administrador de demo.
//   npm run seed         -> crea las tablas que falten y carga los productos si la tabla está vacía
//   npm run seed:reset   -> BORRA todas las tablas y las vuelve a crear con los datos de ejemplo
import bcrypt from "bcrypt";
import sequelize, { iniciarBase } from "./db.js";
import { Producto, Usuario } from "../models/product.models.js";
import enviroment from "../config/enviroment.js";

const H = "/img/productos/herramienta.svg";
const C = "/img/productos/consumible.svg";

const productos = [
    // Herramientas
    { nombre: "Martillo carpintero 16 oz", precio: 8500, categoria: "herramientas", imagen: H },
    { nombre: "Destornillador Phillips PH2", precio: 3200, categoria: "herramientas", imagen: H },
    { nombre: "Destornillador plano 6 mm", precio: 2900, categoria: "herramientas", imagen: H },
    { nombre: "Pinza universal 8\"", precio: 7400, categoria: "herramientas", imagen: H },
    { nombre: "Llave ajustable 10\"", precio: 9800, categoria: "herramientas", imagen: H },
    { nombre: "Juego de llaves Allen x9", precio: 6100, categoria: "herramientas", imagen: H },
    { nombre: "Cinta métrica 5 m", precio: 4500, categoria: "herramientas", imagen: H },
    { nombre: "Nivel de burbuja 40 cm", precio: 7900, categoria: "herramientas", imagen: H },
    { nombre: "Serrucho de costilla", precio: 11200, categoria: "herramientas", imagen: H },
    { nombre: "Taladro percutor 650 W", precio: 68900, categoria: "herramientas", imagen: H },
    { nombre: "Amoladora angular 115 mm", precio: 59500, categoria: "herramientas", imagen: H },
    { nombre: "Trincheta profesional", precio: 3800, categoria: "herramientas", imagen: H },
    // Consumibles
    { nombre: "Tornillos para madera x100", precio: 2600, categoria: "consumibles", imagen: C },
    { nombre: "Tarugos 8 mm x50", precio: 1900, categoria: "consumibles", imagen: C },
    { nombre: "Clavos 2\" x500 g", precio: 2400, categoria: "consumibles", imagen: C },
    { nombre: "Lija al agua grano 180", precio: 650, categoria: "consumibles", imagen: C },
    { nombre: "Cinta aisladora 20 m", precio: 1500, categoria: "consumibles", imagen: C },
    { nombre: "Cinta de papel 24 mm", precio: 1700, categoria: "consumibles", imagen: C },
    { nombre: "Silicona transparente 280 ml", precio: 5200, categoria: "consumibles", imagen: C },
    { nombre: "Pegamento de contacto 250 ml", precio: 4800, categoria: "consumibles", imagen: C },
    { nombre: "Disco de corte 115 mm", precio: 1300, categoria: "consumibles", imagen: C },
    { nombre: "Mecha para metal 6 mm", precio: 2100, categoria: "consumibles", imagen: C },
    { nombre: "Guantes de trabajo", precio: 3500, categoria: "consumibles", imagen: C },
    { nombre: "Lubricante multiuso 400 ml", precio: 6300, categoria: "consumibles", imagen: C, activo: false }
];

const reset = process.argv.includes("--reset");

try {
    await iniciarBase(reset ? { force: true } : {});

    if ((await Producto.count()) === 0) {
        await Producto.bulkCreate(productos);
        console.log(`Se cargaron ${productos.length} productos.`);
    } else {
        console.log("La tabla productos ya tenía datos: no se cargaron productos (usá npm run seed:reset para empezar de cero).");
    }

    const { demo } = enviroment;
    if (demo.email && demo.password) {
        const existe = await Usuario.findOne({ where: { email: demo.email } });
        if (!existe) {
            await Usuario.create({
                nombre: demo.nombre,
                email: demo.email,
                password: await bcrypt.hash(demo.password, 10),
                es_admin: true
            });
            console.log(`Se creó el administrador ${demo.email}.`);
        }
    }
} catch (error) {
    console.error("Error al cargar los datos:", error.message);
    process.exitCode = 1;
} finally {
    await sequelize.close();
}
