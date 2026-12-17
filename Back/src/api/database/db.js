// Conexión a la base de datos con Sequelize (ORM).
import { Sequelize } from "sequelize";
import mysql from "mysql2/promise";
import enviroment from "../config/enviroment.js";

const { database } = enviroment;

const sequelize = database.dialect === "sqlite"
    ? new Sequelize({ dialect: "sqlite", storage: database.storage || ":memory:", logging: false })
    : new Sequelize(database.name, database.user, database.password, {
        host: database.host,
        port: database.port,
        dialect: "mysql",
        logging: false,
        timezone: "-03:00"
    });

// Crea la base en MySQL si todavía no existe (Sequelize crea las tablas, pero no la base).
export const crearBaseSiNoExiste = async () => {
    if (database.dialect !== "mysql") return;
    if (!database.name || !/^\w+$/.test(database.name)) {
        throw new Error("DB_NAME falta en el .env o tiene caracteres raros (usá letras, números y _)");
    }
    const conexion = await mysql.createConnection({
        host: database.host,
        port: database.port,
        user: database.user,
        password: database.password
    });
    await conexion.query(`CREATE DATABASE IF NOT EXISTS \`${database.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conexion.end();
};

// Conecta y crea las tablas que falten. Con { force: true } las borra y las vuelve a crear.
export const iniciarBase = async (opciones = {}) => {
    await crearBaseSiNoExiste();
    await sequelize.authenticate();
    await sequelize.sync(opciones);
};

export default sequelize;
